from flask import Blueprint, jsonify, request
from src.database_config import db_config
from datetime import datetime, timedelta
import json

tourism_bp = Blueprint('tourism', __name__)

@tourism_bp.route('/health', methods=['GET'])
def health_check():
    """Endpoint para verificar se a API está funcionando"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'service': 'Rio Turismo API'
    })

@tourism_bp.route('/metrics/summary', methods=['GET'])
def get_summary_metrics():
    """Retorna métricas resumidas do turismo"""
    try:
        data = db_config.get_summary_metrics()
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        metrics = data[0]
        
        # Dados simulados para complementar (baseados nos sites de referência)
        response = {
            'total_arrivals': int(metrics.get('total_arrivals', 6130000)),
            'average_stay': 7.2,  # Simulado
            'occupancy_rate': 78.4,  # Simulado
            'lead_time': 45,  # Simulado
            'revenue': 12300000,  # Simulado
            'countries': 180,  # Simulado
            'daily_arrivals': int(metrics.get('avg_daily', 2847)),
            'growth_rate': float(metrics.get('growth_rate', 15.2)),
            'last_updated': datetime.now().isoformat()
        }
        
        return jsonify(response)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/arrivals/daily', methods=['GET'])
def get_daily_arrivals():
    """Retorna chegadas diárias"""
    try:
        days = request.args.get('days', 30, type=int)
        data = db_config.get_daily_arrivals(days)
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        return jsonify({
            'data': data,
            'total_records': len(data),
            'period_days': days
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/origins/ranking', methods=['GET'])
def get_origins_ranking():
    """Retorna ranking de países de origem"""
    try:
        limit = request.args.get('limit', 10, type=int)
        data = db_config.get_origins_ranking(limit)
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        # Adicionar códigos de países e bandeiras
        country_codes = {
            'Brazil': {'code': 'BR', 'flag': '🇧🇷'},
            'Argentina': {'code': 'AR', 'flag': '🇦🇷'},
            'Chile': {'code': 'CL', 'flag': '🇨🇱'},
            'United States': {'code': 'US', 'flag': '🇺🇸'},
            'France': {'code': 'FR', 'flag': '🇫🇷'},
            'Germany': {'code': 'DE', 'flag': '🇩🇪'},
            'Italy': {'code': 'IT', 'flag': '🇮🇹'},
            'Spain': {'code': 'ES', 'flag': '🇪🇸'},
            'United Kingdom': {'code': 'GB', 'flag': '🇬🇧'},
            'Canada': {'code': 'CA', 'flag': '🇨🇦'}
        }
        
        for item in data:
            country_info = country_codes.get(item['country'], {'code': 'XX', 'flag': '🏳️'})
            item['country_code'] = country_info['code']
            item['flag'] = country_info['flag']
        
        return jsonify({
            'data': data,
            'total_records': len(data)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/airports/performance', methods=['GET'])
def get_airport_performance():
    """Retorna performance por aeroporto"""
    try:
        data = db_config.get_airport_performance()
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        return jsonify({
            'data': data,
            'total_airports': len(data)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/analysis/seasonal', methods=['GET'])
def get_seasonal_analysis():
    """Retorna análise de sazonalidade"""
    try:
        data = db_config.get_seasonal_analysis()
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        # Adicionar nomes dos meses
        month_names = {
            1: 'Janeiro', 2: 'Fevereiro', 3: 'Março', 4: 'Abril',
            5: 'Maio', 6: 'Junho', 7: 'Julho', 8: 'Agosto',
            9: 'Setembro', 10: 'Outubro', 11: 'Novembro', 12: 'Dezembro'
        }
        
        for item in data:
            item['month_name'] = month_names.get(int(item['month']), 'Desconhecido')
        
        return jsonify({
            'data': data,
            'total_months': len(data)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/events/carnival', methods=['GET'])
def get_carnival_analysis():
    """Retorna análise do Carnaval"""
    try:
        year = request.args.get('year', 2024, type=int)
        
        # Datas do Carnaval por ano
        carnival_dates = {
            2023: ('2023-02-18', '2023-02-25'),
            2024: ('2024-02-10', '2024-02-17')
        }
        
        if year not in carnival_dates:
            return jsonify({'error': 'Ano não disponível'}), 400
        
        start_date, end_date = carnival_dates[year]
        data = db_config.get_event_analysis('Carnaval', start_date, end_date)
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        # Calcular estatísticas
        total_arrivals = sum(item['arrivals_count'] for item in data)
        avg_daily = total_arrivals / len(set(item['date'] for item in data)) if data else 0
        peak_day = max(data, key=lambda x: x['arrivals_count']) if data else None
        
        return jsonify({
            'event': 'Carnaval',
            'year': year,
            'period': {'start': start_date, 'end': end_date},
            'summary': {
                'total_arrivals': total_arrivals,
                'avg_daily_arrivals': round(avg_daily, 1),
                'peak_day': peak_day['date'] if peak_day else None,
                'peak_arrivals': peak_day['arrivals_count'] if peak_day else 0
            },
            'daily_data': data,
            'total_records': len(data)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/events/reveillon', methods=['GET'])
def get_reveillon_analysis():
    """Retorna análise do Réveillon"""
    try:
        year = request.args.get('year', 2024, type=int)
        
        # Período do Réveillon (25 dez a 5 jan)
        start_date = f'{year-1}-12-25'
        end_date = f'{year}-01-05'
        
        data = db_config.get_event_analysis('Réveillon', start_date, end_date)
        
        if not data:
            return jsonify({'error': 'Não foi possível obter dados'}), 500
        
        # Separar pré e pós Réveillon
        pre_reveillon = [item for item in data if item['date'] < f'{year}-01-01']
        pos_reveillon = [item for item in data if item['date'] >= f'{year}-01-01']
        
        total_arrivals = sum(item['arrivals_count'] for item in data)
        pre_total = sum(item['arrivals_count'] for item in pre_reveillon)
        pos_total = sum(item['arrivals_count'] for item in pos_reveillon)
        
        return jsonify({
            'event': 'Réveillon',
            'year': year,
            'period': {'start': start_date, 'end': end_date},
            'summary': {
                'total_arrivals': total_arrivals,
                'pre_reveillon_arrivals': pre_total,
                'pos_reveillon_arrivals': pos_total,
                'pre_percentage': round(pre_total * 100 / total_arrivals, 1) if total_arrivals > 0 else 0
            },
            'daily_data': data,
            'total_records': len(data)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@tourism_bp.route('/forecasts/next-month', methods=['GET'])
def get_forecasts():
    """Retorna previsões para o próximo mês"""
    try:
        # Análise de tendências baseada em dados históricos
        seasonal_data = db_config.get_seasonal_analysis()
        
        if not seasonal_data:
            return jsonify({'error': 'Não foi possível obter dados para previsão'}), 500
        
        next_month = (datetime.now().month % 12) + 1
        current_month_data = next((item for item in seasonal_data if int(item['month']) == next_month), None)
        
        if current_month_data:
            projected_daily = float(current_month_data['avg_daily_arrivals'])
            projected_monthly = projected_daily * 30  # Aproximação
        else:
            # Fallback para média geral
            avg_daily = sum(float(item['avg_daily_arrivals']) for item in seasonal_data) / len(seasonal_data)
            projected_daily = avg_daily
            projected_monthly = avg_daily * 30
        
        return jsonify({
            'forecast_period': 'next_month',
            'projected_daily_avg': round(projected_daily, 1),
            'projected_monthly_total': round(projected_monthly, 0),
            'confidence_level': 'medium',
            'based_on': 'historical_seasonal_patterns',
            'generated_at': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

