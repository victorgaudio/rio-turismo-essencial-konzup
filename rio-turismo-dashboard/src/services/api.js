// Serviço para comunicação com a API do backend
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
    return this.fetchData('/metrics/summary');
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
}

export default new ApiService();

