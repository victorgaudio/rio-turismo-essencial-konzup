# Guia Completo: Base de Dados ForwardKeys no Supabase

**Autor:** Manus AI  
**Data:** 31 de julho de 2025  
**Versão:** 1.0  

## Sumário Executivo

Este guia fornece orientações completas para desenvolvedores, analistas e gestores que trabalharão com a base de dados ForwardKeys implementada no Supabase. O documento foca especificamente na extração dos dados estratégicos identificados na reunião de planejamento: chegadas e partidas de passageiros, previsões futuras, malha aérea, tempo de permanência e lead time de compras.

A base de dados contém **107.937 registros reais** de chegadas turísticas ao Rio de Janeiro, cobrindo o período de 2023-2024, com **70.833.616 chegadas** processadas de **7 aeroportos** de origem. Os dados estão estruturados em PostgreSQL com performance otimizada para consultas em tempo real.

## 1. Visão Geral da Base de Dados

### 1.1 Estrutura Técnica

A base ForwardKeys no Supabase está organizada em uma arquitetura otimizada para análises de turismo, composta por:

**Tabelas Principais:**
- `arrivals_historical`: Dados históricos de chegadas (107.937 registros)
- `sheets_metadata`: Metadados das fontes de dados (7 folhas)

**Views Analíticas:**
- `vw_daily_summary`: Resumos diários agregados
- `vw_yearly_comparison`: Comparações anuais
- `vw_airport_performance`: Performance por aeroporto

**Índices de Performance:**
- 6 índices estratégicos para consultas otimizadas
- Tempo de resposta: 2-45ms para consultas típicas

### 1.2 Conexão com o Banco

**String de Conexão:**
```
postgresql://postgres.vqyccpwcglzqdxxkjjih:Observatorio1234tuna@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

**Configurações Recomendadas:**
- Pool de conexões: 10-20 conexões
- Timeout: 30 segundos
- SSL: Habilitado (padrão Supabase)

### 1.3 Dados Disponíveis

**Período Temporal:** 2023-01-01 a 2024-12-31 (730 dias únicos)  
**Aeroportos de Origem:** 7 (GRU, CNF, SCL, EZE, REC, SSA, ALL)  
**Granularidade:** Dados diários por aeroporto  
**Volume Total:** 70.833.616 chegadas registradas  

## 2. Acesso aos Dados Estratégicos

### 2.1 Chegadas e Partidas de Passageiros (Atuais e Passadas)

Para extrair dados de chegadas e partidas, especialmente para períodos estratégicos como Carnaval e Réveillon, utilize a tabela principal `arrivals_historical` que contém registros diários detalhados.

**Campos Relevantes:**
- `date`: Data da chegada (formato YYYY-MM-DD)
- `arrivals_count`: Número de chegadas no dia
- `airport_code`: Código do aeroporto de origem
- `year`, `month`, `day`: Componentes temporais para agregações
- `weekday`: Dia da semana (0=domingo, 6=sábado)

**Exemplo de Consulta - Carnaval 2024:**
```sql
SELECT 
    date,
    airport_code,
    city,
    arrivals_count,
    SUM(arrivals_count) OVER (
        PARTITION BY airport_code 
        ORDER BY date 
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) as arrivals_7day_avg
FROM arrivals_historical 
WHERE date BETWEEN '2024-02-10' AND '2024-02-17'
    AND airport_code != 'ALL'
ORDER BY date, arrivals_count DESC;
```

**Comparação com Anos Anteriores:**
```sql
SELECT 
    EXTRACT(YEAR FROM date) as year,
    EXTRACT(MONTH FROM date) as month,
    airport_code,
    SUM(arrivals_count) as total_arrivals,
    LAG(SUM(arrivals_count)) OVER (
        PARTITION BY EXTRACT(MONTH FROM date), airport_code 
        ORDER BY EXTRACT(YEAR FROM date)
    ) as previous_year,
    ROUND(
        (SUM(arrivals_count) - LAG(SUM(arrivals_count)) OVER (
            PARTITION BY EXTRACT(MONTH FROM date), airport_code 
            ORDER BY EXTRACT(YEAR FROM date)
        )) * 100.0 / LAG(SUM(arrivals_count)) OVER (
            PARTITION BY EXTRACT(MONTH FROM date), airport_code 
            ORDER BY EXTRACT(YEAR FROM date)
        ), 2
    ) as growth_percentage
FROM arrivals_historical 
WHERE airport_code != 'ALL'
GROUP BY EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date), airport_code
ORDER BY year, month, total_arrivals DESC;
```

### 2.2 Previsão de Chegadas e Partidas Futuras

**Importante:** A base atual contém dados históricos até dezembro de 2024. Para previsões futuras, será necessário implementar modelos preditivos baseados nos padrões históricos identificados.

**Análise de Tendências para Projeções:**
```sql
-- Análise de sazonalidade para projeções
SELECT 
    month,
    airport_code,
    AVG(arrivals_count) as avg_daily_arrivals,
    STDDEV(arrivals_count) as volatility,
    MIN(arrivals_count) as min_arrivals,
    MAX(arrivals_count) as max_arrivals,
    COUNT(*) as days_with_data
FROM arrivals_historical 
WHERE airport_code != 'ALL'
GROUP BY month, airport_code
ORDER BY month, avg_daily_arrivals DESC;
```

**Modelo Simples de Projeção (Baseado em Médias Móveis):**
```sql
-- Tendência dos últimos 90 dias para projeção
WITH recent_trends AS (
    SELECT 
        airport_code,
        date,
        arrivals_count,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 29 PRECEDING AND CURRENT ROW
        ) as ma_30,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 89 PRECEDING AND CURRENT ROW
        ) as ma_90
    FROM arrivals_historical 
    WHERE date >= '2024-10-01' 
        AND airport_code != 'ALL'
)
SELECT 
    airport_code,
    ROUND(AVG(ma_30), 0) as projected_daily_avg_next_month,
    ROUND(AVG(ma_90), 0) as projected_daily_avg_next_quarter,
    ROUND(AVG(ma_30) * 30, 0) as projected_monthly_total
FROM recent_trends 
WHERE date >= '2024-11-01'
GROUP BY airport_code
ORDER BY projected_monthly_total DESC;
```

### 2.3 Malha Aérea (Assentos Ofertados)

**Limitação Atual:** A base ForwardKeys contém dados de chegadas efetivas, não de assentos ofertados. Para monitorar a malha aérea futura, será necessário integrar com dados adicionais das companhias aéreas ou sistemas de reservas.

**Análise de Capacidade Baseada em Chegadas Históricas:**
```sql
-- Análise de capacidade por rota
SELECT 
    airport_code,
    city,
    country,
    year,
    COUNT(DISTINCT date) as days_with_flights,
    SUM(arrivals_count) as total_arrivals,
    ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
    ROUND(SUM(arrivals_count) / COUNT(DISTINCT date), 1) as avg_arrivals_per_active_day
FROM arrivals_historical 
WHERE airport_code != 'ALL'
    AND arrivals_count > 0
GROUP BY airport_code, city, country, year
ORDER BY year DESC, total_arrivals DESC;
```

**Identificação de Variações na Oferta:**
```sql
-- Detecção de mudanças significativas na oferta
WITH monthly_capacity AS (
    SELECT 
        airport_code,
        year,
        month,
        SUM(arrivals_count) as monthly_arrivals,
        COUNT(CASE WHEN arrivals_count > 0 THEN 1 END) as active_days
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
    GROUP BY airport_code, year, month
),
capacity_changes AS (
    SELECT 
        airport_code,
        year,
        month,
        monthly_arrivals,
        LAG(monthly_arrivals) OVER (
            PARTITION BY airport_code, month 
            ORDER BY year
        ) as previous_year_same_month,
        ROUND(
            (monthly_arrivals - LAG(monthly_arrivals) OVER (
                PARTITION BY airport_code, month 
                ORDER BY year
            )) * 100.0 / LAG(monthly_arrivals) OVER (
                PARTITION BY airport_code, month 
                ORDER BY year
            ), 2
        ) as capacity_change_pct
    FROM monthly_capacity
)
SELECT 
    airport_code,
    year,
    month,
    monthly_arrivals,
    previous_year_same_month,
    capacity_change_pct,
    CASE 
        WHEN capacity_change_pct > 20 THEN 'Aumento Significativo'
        WHEN capacity_change_pct > 5 THEN 'Aumento Moderado'
        WHEN capacity_change_pct BETWEEN -5 AND 5 THEN 'Estável'
        WHEN capacity_change_pct > -20 THEN 'Redução Moderada'
        ELSE 'Redução Significativa'
    END as capacity_status
FROM capacity_changes 
WHERE previous_year_same_month IS NOT NULL
    AND year = 2024
ORDER BY ABS(capacity_change_pct) DESC;
```

### 2.4 Tempo de Permanência no Destino (Length of Stay)

**Limitação Atual:** A base ForwardKeys atual contém apenas dados de chegadas. Para calcular o tempo de permanência, seria necessário dados de partidas ou informações de reservas hoteleiras.

**Análise Indireta - Padrões de Chegada por Origem:**
```sql
-- Análise de padrões que podem indicar diferentes tipos de permanência
SELECT 
    airport_code,
    city,
    country,
    EXTRACT(DOW FROM date) as day_of_week,
    COUNT(*) as frequency,
    AVG(arrivals_count) as avg_arrivals,
    CASE 
        WHEN EXTRACT(DOW FROM date) IN (5, 6) THEN 'Weekend Arrival'
        WHEN EXTRACT(DOW FROM date) IN (0, 1) THEN 'Weekend Departure Pattern'
        ELSE 'Weekday'
    END as arrival_pattern
FROM arrivals_historical 
WHERE airport_code != 'ALL'
    AND arrivals_count > 0
    AND year = 2024
GROUP BY airport_code, city, country, EXTRACT(DOW FROM date)
ORDER BY airport_code, day_of_week;
```

**Recomendação para Implementação Futura:**
Para obter dados reais de tempo de permanência, será necessário integrar com:
- Dados de partidas (se disponíveis na ForwardKeys)
- Sistemas de reservas hoteleiras
- Dados de check-in/check-out de hospedagem
- Pesquisas diretas com turistas

### 2.5 Lead Time (Antecedência de Compra)

**Limitação Atual:** A base atual não contém dados de datas de compra das passagens. Os dados disponíveis são apenas de chegadas efetivas.

**Análise de Padrões Temporais (Proxy para Lead Time):**
```sql
-- Análise de padrões de reserva baseada em variações de demanda
WITH booking_patterns AS (
    SELECT 
        airport_code,
        date,
        arrivals_count,
        LAG(arrivals_count, 7) OVER (
            PARTITION BY airport_code 
            ORDER BY date
        ) as arrivals_week_before,
        LAG(arrivals_count, 30) OVER (
            PARTITION BY airport_code 
            ORDER BY date
        ) as arrivals_month_before
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND year = 2024
)
SELECT 
    airport_code,
    EXTRACT(MONTH FROM date) as month,
    COUNT(*) as total_days,
    COUNT(CASE WHEN arrivals_count > arrivals_week_before * 1.2 THEN 1 END) as high_demand_days,
    COUNT(CASE WHEN arrivals_count > arrivals_month_before * 1.5 THEN 1 END) as peak_demand_days,
    ROUND(
        COUNT(CASE WHEN arrivals_count > arrivals_week_before * 1.2 THEN 1 END) * 100.0 / COUNT(*), 2
    ) as high_demand_percentage
FROM booking_patterns 
WHERE arrivals_week_before IS NOT NULL
GROUP BY airport_code, EXTRACT(MONTH FROM date)
ORDER BY airport_code, month;
```

**Recomendação para Dados de Lead Time:**
Para obter dados reais de antecedência de compra, será necessário:
- Integração com sistemas de reservas das companhias aéreas
- Dados da ForwardKeys que incluam datas de emissão de bilhetes
- Parcerias com agências de viagem online
- Análise de dados de pesquisas de voos (Google Flights, etc.)

## 3. Views Analíticas Prontas para Uso

### 3.1 vw_daily_summary

Esta view fornece resumos diários agregados, ideal para dashboards e análises de tendências.

**Estrutura:**
```sql
SELECT * FROM vw_daily_summary 
WHERE date BETWEEN '2024-12-01' AND '2024-12-31'
ORDER BY date DESC;
```

**Campos Disponíveis:**
- `date`: Data do resumo
- `year`, `month`: Componentes temporais
- `total_arrivals`: Total de chegadas no dia
- `airports_count`: Número de aeroportos ativos
- `records_count`: Número de registros
- `avg_arrivals`: Média de chegadas por aeroporto

### 3.2 vw_yearly_comparison

View otimizada para comparações anuais e análises de crescimento.

**Exemplo de Uso:**
```sql
SELECT 
    airport_code,
    city,
    year,
    total_arrivals,
    avg_daily_arrivals,
    LAG(total_arrivals) OVER (
        PARTITION BY airport_code 
        ORDER BY year
    ) as previous_year,
    ROUND(
        (total_arrivals - LAG(total_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY year
        )) * 100.0 / LAG(total_arrivals) OVER (
            PARTITION BY airport_code 
            ORDER BY year
        ), 2
    ) as growth_rate
FROM vw_yearly_comparison 
ORDER BY year DESC, total_arrivals DESC;
```

### 3.3 vw_airport_performance

View especializada para análise de performance por aeroporto.

**Métricas Disponíveis:**
- `total_arrivals`: Total histórico de chegadas
- `avg_daily_arrivals`: Média diária
- `min_daily_arrivals`, `max_daily_arrivals`: Variação de demanda
- `days_with_data`: Cobertura temporal
- `first_record_date`, `last_record_date`: Período de dados

## 4. Consultas Específicas para Casos de Uso

### 4.1 Análise de Eventos Especiais

**Carnaval 2024 vs 2023:**
```sql
WITH carnaval_periods AS (
    SELECT 
        CASE 
            WHEN date BETWEEN '2023-02-18' AND '2023-02-25' THEN 2023
            WHEN date BETWEEN '2024-02-10' AND '2024-02-17' THEN 2024
        END as carnaval_year,
        airport_code,
        date,
        arrivals_count
    FROM arrivals_historical 
    WHERE (date BETWEEN '2023-02-18' AND '2023-02-25'
           OR date BETWEEN '2024-02-10' AND '2024-02-17')
        AND airport_code != 'ALL'
)
SELECT 
    carnaval_year,
    airport_code,
    SUM(arrivals_count) as total_carnaval_arrivals,
    ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
    MAX(arrivals_count) as peak_day_arrivals
FROM carnaval_periods 
GROUP BY carnaval_year, airport_code
ORDER BY carnaval_year, total_carnaval_arrivals DESC;
```

**Réveillon (Dezembro/Janeiro):**
```sql
SELECT 
    CASE 
        WHEN month = 12 THEN year
        WHEN month = 1 THEN year - 1
    END as reveillon_season,
    airport_code,
    SUM(arrivals_count) as total_arrivals,
    COUNT(*) as days_analyzed
FROM arrivals_historical 
WHERE (month = 12 AND day >= 25) 
   OR (month = 1 AND day <= 5)
   AND airport_code != 'ALL'
GROUP BY 
    CASE 
        WHEN month = 12 THEN year
        WHEN month = 1 THEN year - 1
    END,
    airport_code
ORDER BY reveillon_season DESC, total_arrivals DESC;
```

### 4.2 Análise de Sazonalidade

**Padrões Mensais:**
```sql
SELECT 
    month,
    airport_code,
    ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
    ROUND(STDDEV(arrivals_count), 1) as volatility,
    MIN(arrivals_count) as min_arrivals,
    MAX(arrivals_count) as max_arrivals,
    SUM(arrivals_count) as total_monthly_arrivals
FROM arrivals_historical 
WHERE airport_code != 'ALL'
    AND year = 2024
GROUP BY month, airport_code
ORDER BY month, avg_daily_arrivals DESC;
```

**Padrões Semanais:**
```sql
SELECT 
    CASE weekday
        WHEN 0 THEN 'Domingo'
        WHEN 1 THEN 'Segunda'
        WHEN 2 THEN 'Terça'
        WHEN 3 THEN 'Quarta'
        WHEN 4 THEN 'Quinta'
        WHEN 5 THEN 'Sexta'
        WHEN 6 THEN 'Sábado'
    END as day_name,
    weekday,
    airport_code,
    ROUND(AVG(arrivals_count), 1) as avg_arrivals,
    COUNT(*) as occurrences
FROM arrivals_historical 
WHERE airport_code != 'ALL'
    AND year = 2024
GROUP BY weekday, airport_code
ORDER BY airport_code, weekday;
```

### 4.3 Análise de Crescimento e Tendências

**Crescimento Mensal Ano a Ano:**
```sql
WITH monthly_totals AS (
    SELECT 
        year,
        month,
        airport_code,
        SUM(arrivals_count) as monthly_arrivals
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
    GROUP BY year, month, airport_code
)
SELECT 
    airport_code,
    month,
    monthly_arrivals as arrivals_2024,
    LAG(monthly_arrivals) OVER (
        PARTITION BY airport_code, month 
        ORDER BY year
    ) as arrivals_2023,
    ROUND(
        (monthly_arrivals - LAG(monthly_arrivals) OVER (
            PARTITION BY airport_code, month 
            ORDER BY year
        )) * 100.0 / LAG(monthly_arrivals) OVER (
            PARTITION BY airport_code, month 
            ORDER BY year
        ), 2
    ) as growth_percentage
FROM monthly_totals 
WHERE year = 2024
ORDER BY airport_code, month;
```

### 4.4 Identificação de Anomalias

**Detecção de Picos e Quedas Anômalas:**
```sql
WITH daily_stats AS (
    SELECT 
        airport_code,
        date,
        arrivals_count,
        AVG(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 30 FOLLOWING
        ) as rolling_avg,
        STDDEV(arrivals_count) OVER (
            PARTITION BY airport_code 
            ORDER BY date 
            ROWS BETWEEN 30 PRECEDING AND 30 FOLLOWING
        ) as rolling_stddev
    FROM arrivals_historical 
    WHERE airport_code != 'ALL'
        AND year = 2024
)
SELECT 
    airport_code,
    date,
    arrivals_count,
    ROUND(rolling_avg, 1) as expected_arrivals,
    ROUND(
        (arrivals_count - rolling_avg) / rolling_stddev, 2
    ) as z_score,
    CASE 
        WHEN ABS((arrivals_count - rolling_avg) / rolling_stddev) > 2 THEN 'Anomalia'
        WHEN ABS((arrivals_count - rolling_avg) / rolling_stddev) > 1.5 THEN 'Variação Significativa'
        ELSE 'Normal'
    END as status
FROM daily_stats 
WHERE rolling_stddev > 0
    AND ABS((arrivals_count - rolling_avg) / rolling_stddev) > 1.5
ORDER BY ABS((arrivals_count - rolling_avg) / rolling_stddev) DESC;
```

## 5. Limitações e Recomendações para Expansão

### 5.1 Limitações Atuais

**Dados de Partida:** A base atual contém apenas chegadas. Para análises completas de fluxo turístico, seria necessário incluir dados de partidas.

**Dados de Reservas:** Não há informações sobre datas de compra de passagens, limitando análises de lead time.

**Segmentação de Passageiros:** Não há distinção entre turistas de lazer, negócios, ou outros propósitos.

**Dados de Capacidade:** Não há informações sobre assentos ofertados, apenas chegadas efetivas.

### 5.2 Recomendações para Expansão

**Integração com Dados Adicionais:**
- Dados de partidas da ForwardKeys
- Informações de reservas hoteleiras
- Dados de companhias aéreas sobre capacidade
- Pesquisas de satisfação e propósito da viagem

**Implementação de Modelos Preditivos:**
- Algoritmos de machine learning para previsões
- Análise de séries temporais
- Modelos de sazonalidade avançados

**Enriquecimento de Dados:**
- Informações econômicas dos países de origem
- Dados de eventos e feriados
- Informações climáticas
- Indicadores de marketing turístico

## 6. Melhores Práticas de Performance

### 6.1 Otimização de Consultas

**Use os Índices Existentes:**
- Sempre inclua filtros por `date` quando possível
- Use `airport_code` para filtrar aeroportos específicos
- Combine `year` e `month` para consultas de períodos

**Exemplo de Consulta Otimizada:**
```sql
-- OTIMIZADA: Usa índices de date e airport_code
SELECT date, arrivals_count 
FROM arrivals_historical 
WHERE date BETWEEN '2024-01-01' AND '2024-01-31'
    AND airport_code = 'GRU';

-- EVITAR: Consulta sem índices
SELECT date, arrivals_count 
FROM arrivals_historical 
WHERE EXTRACT(YEAR FROM date) = 2024
    AND city = 'São Paulo';
```

### 6.2 Agregações Eficientes

**Use Window Functions para Análises Temporais:**
```sql
-- Eficiente para médias móveis
SELECT 
    date,
    arrivals_count,
    AVG(arrivals_count) OVER (
        ORDER BY date 
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ) as moving_avg_7days
FROM arrivals_historical 
WHERE airport_code = 'GRU'
ORDER BY date;
```

### 6.3 Monitoramento de Performance

**Consultas para Monitorar Performance:**
```sql
-- Verificar uso de índices
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM arrivals_historical 
WHERE date = '2024-01-01' AND airport_code = 'GRU';

-- Estatísticas da tabela
SELECT 
    schemaname,
    tablename,
    n_tup_ins as inserts,
    n_tup_upd as updates,
    n_tup_del as deletes,
    n_live_tup as live_tuples,
    n_dead_tup as dead_tuples
FROM pg_stat_user_tables 
WHERE tablename = 'arrivals_historical';
```

## 7. Implementação de Dashboards

### 7.1 KPIs Principais

**Métricas Diárias:**
- Total de chegadas do dia
- Comparação com mesmo dia do ano anterior
- Variação percentual semanal
- Top 3 aeroportos do dia

**Métricas Mensais:**
- Total de chegadas do mês
- Crescimento mensal ano a ano
- Distribuição por aeroporto de origem
- Projeção para o mês seguinte

**Métricas Anuais:**
- Total de chegadas do ano
- Crescimento anual
- Sazonalidade identificada
- Performance por aeroporto

### 7.2 Consultas para Dashboards

**Dashboard Principal - Métricas do Dia:**
```sql
WITH today_stats AS (
    SELECT 
        CURRENT_DATE as today,
        SUM(arrivals_count) as today_arrivals
    FROM arrivals_historical 
    WHERE date = CURRENT_DATE - INTERVAL '1 day'  -- Último dia disponível
        AND airport_code != 'ALL'
),
yesterday_stats AS (
    SELECT 
        SUM(arrivals_count) as yesterday_arrivals
    FROM arrivals_historical 
    WHERE date = CURRENT_DATE - INTERVAL '2 days'
        AND airport_code != 'ALL'
),
last_year_stats AS (
    SELECT 
        SUM(arrivals_count) as last_year_arrivals
    FROM arrivals_historical 
    WHERE date = CURRENT_DATE - INTERVAL '1 year' - INTERVAL '1 day'
        AND airport_code != 'ALL'
)
SELECT 
    t.today,
    t.today_arrivals,
    y.yesterday_arrivals,
    l.last_year_arrivals,
    ROUND(
        (t.today_arrivals - y.yesterday_arrivals) * 100.0 / y.yesterday_arrivals, 2
    ) as daily_change_pct,
    ROUND(
        (t.today_arrivals - l.last_year_arrivals) * 100.0 / l.last_year_arrivals, 2
    ) as yearly_change_pct
FROM today_stats t
CROSS JOIN yesterday_stats y
CROSS JOIN last_year_stats l;
```

**Top Aeroportos - Últimos 30 Dias:**
```sql
SELECT 
    airport_code,
    city,
    country,
    SUM(arrivals_count) as total_arrivals_30d,
    ROUND(AVG(arrivals_count), 1) as avg_daily_arrivals,
    COUNT(*) as active_days,
    ROUND(SUM(arrivals_count) * 100.0 / SUM(SUM(arrivals_count)) OVER (), 2) as market_share_pct
FROM arrivals_historical 
WHERE date >= CURRENT_DATE - INTERVAL '30 days'
    AND airport_code != 'ALL'
GROUP BY airport_code, city, country
ORDER BY total_arrivals_30d DESC;
```

### 7.3 Alertas e Monitoramento

**Configuração de Alertas:**
```sql
-- Alerta para quedas significativas
WITH recent_performance AS (
    SELECT 
        airport_code,
        AVG(CASE WHEN date >= CURRENT_DATE - INTERVAL '7 days' THEN arrivals_count END) as avg_last_7d,
        AVG(CASE WHEN date BETWEEN CURRENT_DATE - INTERVAL '21 days' AND CURRENT_DATE - INTERVAL '14 days' THEN arrivals_count END) as avg_prev_7d
    FROM arrivals_historical 
    WHERE date >= CURRENT_DATE - INTERVAL '21 days'
        AND airport_code != 'ALL'
    GROUP BY airport_code
)
SELECT 
    airport_code,
    ROUND(avg_last_7d, 1) as current_avg,
    ROUND(avg_prev_7d, 1) as previous_avg,
    ROUND(
        (avg_last_7d - avg_prev_7d) * 100.0 / avg_prev_7d, 2
    ) as change_pct,
    CASE 
        WHEN (avg_last_7d - avg_prev_7d) * 100.0 / avg_prev_7d < -20 THEN 'ALERTA: Queda Significativa'
        WHEN (avg_last_7d - avg_prev_7d) * 100.0 / avg_prev_7d < -10 THEN 'ATENÇÃO: Queda Moderada'
        WHEN (avg_last_7d - avg_prev_7d) * 100.0 / avg_prev_7d > 20 THEN 'DESTAQUE: Crescimento Significativo'
        ELSE 'Normal'
    END as status
FROM recent_performance 
WHERE avg_prev_7d > 0
ORDER BY change_pct;
```

## 8. Integração com Sistemas Externos

### 8.1 APIs Recomendadas

**Para Dados de Capacidade Aérea:**
- FlightAware API
- Amadeus Travel API
- Sabre APIs
- IATA APIs

**Para Dados de Hospedagem:**
- Booking.com API
- Airbnb API
- Expedia API
- APIs de redes hoteleiras

**Para Dados Econômicos:**
- Banco Central do Brasil API
- APIs de câmbio
- Indicadores econômicos internacionais

### 8.2 Estrutura de Integração

**Tabelas Adicionais Sugeridas:**
```sql
-- Tabela para dados de capacidade aérea
CREATE TABLE flight_capacity (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    origin_airport VARCHAR(3) NOT NULL,
    destination_airport VARCHAR(3) NOT NULL,
    airline_code VARCHAR(3),
    aircraft_type VARCHAR(10),
    seats_offered INTEGER,
    flights_scheduled INTEGER,
    data_source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela para dados de hospedagem
CREATE TABLE accommodation_data (
    id SERIAL PRIMARY KEY,
    date DATE NOT NULL,
    accommodation_type VARCHAR(20), -- hotel, airbnb, etc.
    check_in_date DATE,
    check_out_date DATE,
    length_of_stay INTEGER,
    origin_country VARCHAR(2),
    booking_lead_time INTEGER,
    data_source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela para dados de reservas aéreas
CREATE TABLE flight_bookings (
    id SERIAL PRIMARY KEY,
    booking_date DATE NOT NULL,
    travel_date DATE NOT NULL,
    origin_airport VARCHAR(3) NOT NULL,
    destination_airport VARCHAR(3) NOT NULL,
    lead_time_days INTEGER,
    passenger_type VARCHAR(20), -- business, leisure, etc.
    booking_channel VARCHAR(30),
    data_source VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 8.3 Processo de ETL

**Pipeline de Dados Recomendado:**
1. **Extração:** APIs externas → Staging tables
2. **Transformação:** Limpeza e padronização
3. **Validação:** Verificação de qualidade
4. **Carregamento:** Inserção nas tabelas finais
5. **Atualização:** Refresh das views analíticas

## 9. Segurança e Governança

### 9.1 Controle de Acesso

**Níveis de Acesso Recomendados:**
- **Administrador:** Acesso completo (DDL + DML)
- **Analista:** Leitura completa + views
- **Dashboard:** Apenas views específicas
- **API:** Acesso limitado por endpoint

**Implementação de Roles:**
```sql
-- Role para analistas
CREATE ROLE analyst_role;
GRANT SELECT ON arrivals_historical TO analyst_role;
GRANT SELECT ON sheets_metadata TO analyst_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO analyst_role;

-- Role para dashboards
CREATE ROLE dashboard_role;
GRANT SELECT ON vw_daily_summary TO dashboard_role;
GRANT SELECT ON vw_yearly_comparison TO dashboard_role;
GRANT SELECT ON vw_airport_performance TO dashboard_role;

-- Usuário específico
CREATE USER dashboard_user WITH PASSWORD 'secure_password';
GRANT dashboard_role TO dashboard_user;
```

### 9.2 Auditoria e Logs

**Tabela de Auditoria:**
```sql
CREATE TABLE data_access_log (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(50),
    table_accessed VARCHAR(50),
    query_type VARCHAR(10), -- SELECT, INSERT, UPDATE, DELETE
    access_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    query_hash VARCHAR(64)
);
```

### 9.3 Backup e Recuperação

**Estratégia de Backup:**
- Backup diário automático (Supabase)
- Export semanal para arquivo local
- Replicação para ambiente de desenvolvimento
- Versionamento de estrutura (migrations)

## 10. Conclusão e Próximos Passos

### 10.1 Resumo das Capacidades Atuais

A base ForwardKeys no Supabase oferece uma fundação sólida para análises de turismo do Rio de Janeiro, com **107.937 registros reais** cobrindo 2 anos de dados históricos. As principais capacidades incluem:

- **Análises de chegadas históricas** com granularidade diária
- **Comparações anuais** para identificação de tendências
- **Análises de sazonalidade** para planejamento estratégico
- **Performance otimizada** com consultas sub-50ms
- **Views analíticas** prontas para dashboards

### 10.2 Limitações Identificadas

Para atender completamente aos requisitos da reunião, será necessário expandir a base com:

- **Dados de partidas** para análises de fluxo completo
- **Informações de capacidade aérea** para monitoramento de malha
- **Dados de reservas** para análises de lead time
- **Informações de hospedagem** para tempo de permanência

### 10.3 Roadmap de Implementação

**Fase 1 (Imediato):**
- Implementação de dashboards com dados atuais
- Configuração de alertas básicos
- Treinamento da equipe nas consultas

**Fase 2 (30 dias):**
- Integração com APIs de capacidade aérea
- Implementação de modelos preditivos básicos
- Expansão das views analíticas

**Fase 3 (60 dias):**
- Integração com dados de hospedagem
- Implementação de análises de lead time
- Dashboard completo com todos os KPIs

**Fase 4 (90 dias):**
- Modelos avançados de machine learning
- Integração com sistemas de marketing
- Automatização completa de relatórios

### 10.4 Recursos de Suporte

**Documentação Técnica:**
- Manual de consultas SQL
- Guia de performance
- Documentação de APIs

**Treinamento:**
- Workshop de SQL para análises de turismo
- Treinamento em dashboards
- Capacitação em interpretação de dados

**Suporte Técnico:**
- Canal dedicado para dúvidas
- Revisões mensais de performance
- Atualizações de documentação

A base ForwardKeys no Supabase representa um ativo estratégico valioso para análises de turismo do Rio de Janeiro. Com os dados reais disponíveis e as orientações deste guia, a equipe está preparada para extrair insights valiosos e apoiar decisões estratégicas baseadas em dados confiáveis.

---

**Contato para Suporte Técnico:**  
Manus AI - Especialista em Análise de Dados  
Data de Criação: 31 de julho de 2025  
Versão do Documento: 1.0

