import psycopg2
from psycopg2.extras import RealDictCursor
import os
from datetime import datetime, timedelta

class DatabaseConfig:
    def __init__(self):
        # Configuração do Supabase/PostgreSQL
        self.connection_string = "postgresql://postgres.vqyccpwcglzqdxxkjjih:Observatorio1234tuna@aws-0-us-east-1.pooler.supabase.com:5432/postgres"
        
    def get_connection(self):
        """Retorna uma conexão com o banco de dados"""
        try:
            conn = psycopg2.connect(
                self.connection_string,
                cursor_factory=RealDictCursor
            )
            return conn
        except Exception as e:
            print(f"Erro ao conectar com o banco: {e}")
            return None
    
    def execute_query(self, query, params=None):
        """Executa uma query e retorna os resultados"""
        conn = self.get_connection()
        if not conn:
            return None
            
        try:
            with conn.cursor() as cursor:
                cursor.execute(query, params)
                results = cursor.fetchall()
                return [dict(row) for row in results]
        except Exception as e:
            print(f"Erro ao executar query: {e}")
            return None
        finally:
            conn.close()
    
    def get_summary_metrics(self):
        """Retorna métricas resumidas do turismo"""
        query = """
        WITH recent_data AS (
            SELECT 
                SUM(arrivals_count) as total_arrivals,
                COUNT(DISTINCT date) as days_active,
                AVG(arrivals_count) as avg_daily,
                COUNT(DISTINCT airport_code) as active_airports
            FROM arrivals_historical 
            WHERE date >= CURRENT_DATE - INTERVAL '365 days'
                AND airport_code != 'ALL'
        ),
        growth_data AS (
            SELECT 
                EXTRACT(YEAR FROM date) as year,
                SUM(arrivals_count) as yearly_total
            FROM arrivals_historical 
            WHERE airport_code != 'ALL'
                AND EXTRACT(YEAR FROM date) IN (2023, 2024)
            GROUP BY EXTRACT(YEAR FROM date)
        )
        SELECT 
            r.total_arrivals,
            r.avg_daily,
            r.active_airports,
            COALESCE(
                ROUND(
                    (MAX(CASE WHEN g.year = 2024 THEN g.yearly_total END) - 
                     MAX(CASE WHEN g.year = 2023 THEN g.yearly_total END)) * 100.0 / 
                    NULLIF(MAX(CASE WHEN g.year = 2023 THEN g.yearly_total END), 0), 2
                ), 0
            ) as growth_rate
        FROM recent_data r
        CROSS JOIN growth_data g
        GROUP BY r.total_arrivals, r.avg_daily, r.active_airports;
        """
        return self.execute_query(query)
    
    def get_daily_arrivals(self, days=30):
        """Retorna chegadas diárias dos últimos N dias"""
        query = """
        SELECT 
            date,
            SUM(arrivals_count) as total_arrivals,
            COUNT(DISTINCT airport_code) as airports_active
        FROM arrivals_historical 
        WHERE airport_code != 'ALL'
        GROUP BY date
        ORDER BY date DESC
        LIMIT %s;
        """
        return self.execute_query(query, (days,))
    
    def get_origins_ranking(self, limit=10):
        """Retorna ranking de países de origem"""
        query = """
        WITH current_year AS (
            SELECT 
                country,
                SUM(arrivals_count) as arrivals_2024
            FROM arrivals_historical 
            WHERE EXTRACT(YEAR FROM date) = 2024
                AND airport_code != 'ALL'
            GROUP BY country
        ),
        previous_year AS (
            SELECT 
                country,
                SUM(arrivals_count) as arrivals_2023
            FROM arrivals_historical 
            WHERE EXTRACT(YEAR FROM date) = 2023
                AND airport_code != 'ALL'
            GROUP BY country
        )
        SELECT 
            c.country,
            c.arrivals_2024,
            COALESCE(p.arrivals_2023, 0) as arrivals_2023,
            COALESCE(
                ROUND(
                    (c.arrivals_2024 - COALESCE(p.arrivals_2023, 0)) * 100.0 / 
                    NULLIF(p.arrivals_2023, 0), 2
                ), 0
            ) as growth_rate
        FROM current_year c
        LEFT JOIN previous_year p ON c.country = p.country
        ORDER BY c.arrivals_2024 DESC
        LIMIT %s;
        """
        return self.execute_query(query, (limit,))
    
    def get_airport_performance(self):
        """Retorna performance por aeroporto"""
        query = """
        SELECT 
            airport_code,
            city,
            country,
            SUM(arrivals_count) as total_arrivals,
            AVG(arrivals_count) as avg_daily,
            COUNT(DISTINCT date) as days_active,
            MIN(date) as first_record,
            MAX(date) as last_record
        FROM arrivals_historical 
        WHERE airport_code != 'ALL'
        GROUP BY airport_code, city, country
        ORDER BY total_arrivals DESC;
        """
        return self.execute_query(query)
    
    def get_seasonal_analysis(self):
        """Retorna análise de sazonalidade"""
        query = """
        SELECT 
            EXTRACT(MONTH FROM date) as month,
            AVG(arrivals_count) as avg_daily_arrivals,
            SUM(arrivals_count) as total_monthly_arrivals,
            COUNT(*) as days_analyzed
        FROM arrivals_historical 
        WHERE airport_code != 'ALL'
            AND EXTRACT(YEAR FROM date) = 2024
        GROUP BY EXTRACT(MONTH FROM date)
        ORDER BY month;
        """
        return self.execute_query(query)
    
    def get_event_analysis(self, event_name, start_date, end_date):
        """Retorna análise de eventos específicos"""
        query = """
        SELECT 
            date,
            airport_code,
            city,
            country,
            arrivals_count,
            EXTRACT(DOW FROM date) as day_of_week
        FROM arrivals_historical 
        WHERE date BETWEEN %s AND %s
            AND airport_code != 'ALL'
        ORDER BY date, arrivals_count DESC;
        """
        return self.execute_query(query, (start_date, end_date))

# Instância global para uso nas rotas
db_config = DatabaseConfig()

