// Serviço para comunicação com a API do backend
import { formatAirportWithCity } from '../utils/airportCodes.js'

const API_BASE_URL = '/api';

class ApiService {
  async fetchData(endpoint) {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`Erro ao buscar dados de ${endpoint}:`, error);
      throw error;
    }
  }

  // Métricas resumidas
  async getSummaryMetrics() {
    try {
      return await this.fetchData('/metrics/summary');
    } catch (error) {
      console.warn('API não disponível, usando dados mock:', error.message)
      // Fallback para dados mock se a API real falhar
      return {
        total_arrivals: 245000,
        growth_rate: 12.5,
        avg_stay: 5.2,
        top_origin: 'São Paulo',
        daily_arrivals: 3200,
        occupancy_rate: 87,
        revenue: 15000000
      }
    }
  }

  // Chegadas diárias
  async getDailyArrivals(days = 30) {
    return this.fetchData(`/arrivals/daily?days=${days}`);
  }

  // Ranking de origens
  async getOriginsRanking(limit = 10) {
    return this.fetchData(`/origins/ranking?limit=${limit}`);
  }

  // Performance por aeroporto
  async getAirportPerformance() {
    return this.fetchData('/airports/performance');
  }

  // Análise sazonal
  async getSeasonalAnalysis() {
    return this.fetchData('/analysis/seasonal');
  }

  // Análise do Carnaval
  async getCarnavalAnalysis(year = 2024) {
    return this.fetchData(`/events/carnival?year=${year}`);
  }

  // Análise do Réveillon
  async getReveillonAnalysis(year = 2024) {
    return this.fetchData(`/events/reveillon?year=${year}`);
  }

  // Previsões
  async getForecasts() {
    return this.fetchData('/forecasts/next-month');
  }

  // Health check
  async healthCheck() {
    return this.fetchData('/health');
  }

  // ====== NOVOS MÉTODOS PARA O DASHBOARD COMPLETO ======

  // Análise de eventos gerais
  async getEventAnalysis() {
    // Mock data until backend is ready
    return {
      carnaval_2024: {
        arrivals: 125000,
        growth: 15.3,
        peak_day: "2024-02-12"
      },
      reveillon_2024: {
        arrivals: 98000,
        growth: 8.7,
        peak_day: "2024-12-30"
      }
    };
  }

  // Dados de chegadas históricas
  async getArrivalsData(timeRange = 'current') {
    return {
      daily: Array.from({length: 30}, (_, i) => ({
        date: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        arrivals: Math.floor(Math.random() * 5000) + 2000,
        departures: Math.floor(Math.random() * 4800) + 1900
      })).reverse(),
      monthly: [
        { month: 'Jan', arrivals: 45000, departures: 43000 },
        { month: 'Fev', arrivals: 62000, departures: 58000 },
        { month: 'Mar', arrivals: 55000, departures: 52000 },
        { month: 'Abr', arrivals: 48000, departures: 46000 }
      ]
    };
  }

  // Previsões futuras
  async getForecastData() {
    return {
      predictions: Array.from({length: 90}, (_, i) => ({
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        predicted: Math.floor(Math.random() * 4000) + 2500,
        confidence_lower: Math.floor(Math.random() * 3500) + 2000,
        confidence_upper: Math.floor(Math.random() * 4500) + 3000
      })),
      alerts: [
        {
          type: 'opportunity',
          message: 'Capacidade disponível em Junho para campanhas',
          impact: 'medium'
        },
        {
          type: 'warning', 
          message: 'Possível saturação em Dezembro',
          impact: 'high'
        }
      ]
    };
  }

  // Dados de capacidade aérea
  async getCapacityData() {
    return {
      monthly: [
        { month: 'Jan', capacity: 85000, demand: 78000, utilization: 91.8 },
        { month: 'Fev', capacity: 92000, demand: 89000, utilization: 96.7 },
        { month: 'Mar', capacity: 88000, demand: 82000, utilization: 93.2 }
      ],
      routes: [
        { origin: formatAirportWithCity('GRU'), capacity: 25000, frequency: 156 },
        { origin: formatAirportWithCity('EZE'), capacity: 18000, frequency: 89 },
        { origin: formatAirportWithCity('MAD'), capacity: 12000, frequency: 45 }
      ],
      calendar: Array.from({length: 365}, (_, i) => ({
        date: new Date(2024, 0, i + 1).toISOString().split('T')[0],
        capacity: Math.floor(Math.random() * 1000) + 500,
        status: Math.random() > 0.7 ? 'high' : Math.random() > 0.3 ? 'medium' : 'low'
      }))
    };
  }

  // Dados de permanência
  async getStayData() {
    return {
      distribution: [
        { duration: '1-2 dias', count: 15000, percentage: 25 },
        { duration: '3-5 dias', count: 24000, percentage: 40 },
        { duration: '6-10 dias', count: 18000, percentage: 30 },
        { duration: '11+ dias', count: 3000, percentage: 5 }
      ],
      by_origin: [
        { origin: formatAirportWithCity('GRU'), avg_stay: 4.2 },
        { origin: formatAirportWithCity('EZE'), avg_stay: 6.8 },
        { origin: formatAirportWithCity('MIA'), avg_stay: 8.5 },
        { origin: formatAirportWithCity('MAD'), avg_stay: 12.3 }
      ],
      weekly_patterns: Array.from({length: 7}, (_, i) => ({
        day: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][i],
        dayIndex: i,
        totalArrivals: Math.floor(Math.random() * 2000) + 1000,
        leisure: Math.floor(Math.random() * 800) + 400,
        business: Math.floor(Math.random() * 600) + 300,
        type: i === 0 || i === 6 ? 'leisure' : 'business'
      })),
      sunburst: {
        name: 'Permanência',
        children: [
          {
            name: 'Brasil',
            value: 35000,
            children: [
              { name: `${formatAirportWithCity('GRU')} - Curta (1-3 dias)`, value: 20000, stay: '1-3 dias' },
              { name: `${formatAirportWithCity('CNF')} - Média (4-7 dias)`, value: 10000, stay: '4-7 dias' },
              { name: `${formatAirportWithCity('REC')} - Longa (8+ dias)`, value: 5000, stay: '8+ dias' }
            ]
          },
          {
            name: 'Argentina',
            value: 18000,
            children: [
              { name: `${formatAirportWithCity('EZE')} - Curta (1-3 dias)`, value: 5000, stay: '1-3 dias' },
              { name: `${formatAirportWithCity('EZE')} - Média (4-7 dias)`, value: 8000, stay: '4-7 dias' },
              { name: `${formatAirportWithCity('EZE')} - Longa (8+ dias)`, value: 5000, stay: '8+ dias' }
            ]
          },
          {
            name: 'Estados Unidos',
            value: 12000,
            children: [
              { name: `${formatAirportWithCity('MIA')} - Curta (1-3 dias)`, value: 2000, stay: '1-3 dias' },
              { name: `${formatAirportWithCity('MIA')} - Média (4-7 dias)`, value: 5000, stay: '4-7 dias' },
              { name: `${formatAirportWithCity('MIA')} - Longa (8+ dias)`, value: 5000, stay: '8+ dias' }
            ]
          }
        ]
      }
    };
  }

  // Dados de lead time
  async getLeadTimeData() {
    return {
      distribution: [
        { range: '0-7 dias', bookings: 8000, percentage: 12, volume: 8000 },
        { range: '8-30 dias', bookings: 18000, percentage: 27, volume: 18000 },
        { range: '31-60 dias', bookings: 22000, percentage: 33, volume: 22000 },
        { range: '61-90 dias', bookings: 12000, percentage: 18, volume: 12000 },
        { range: '90+ dias', bookings: 7000, percentage: 10, volume: 7000 }
      ],
      volatility: Array.from({length: 12}, (_, i) => ({
        month: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][i],
        volatility: Math.random() * 40 + 10,
        avg_leadtime: Math.random() * 30 + 35
      })),
      campaigns: Array.from({length: 12}, (_, i) => ({
        month: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][i],
        campaigns: i % 3 === 0 ? [
          {
            type: 'Early Bird',
            target_leadtime: 60,
            expected_impact: '+15%',
            period: `${['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'][i]} 2024`
          }
        ] : []
      }))
    };
  }

  // Dados sazonais
  async getSeasonalData() {
    return {
      heatmap: Array.from({length: 12}, (_, month) => 
        Array.from({length: 7}, (_, day) => ({
          month: month + 1,
          day_of_week: day,
          arrivals: Math.floor(Math.random() * 2000) + 500,
          intensity: Math.random()
        }))
      ).flat()
    };
  }
}

export default new ApiService();

