import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { 
  Plane, 
  Calendar, 
  Hotel, 
  DollarSign, 
  Users, 
  TrendingUp, 
  TrendingDown,
  MapPin,
  Clock,
  BarChart3,
  Loader2
} from 'lucide-react'
import logoPrefeitura from './assets/logo-prefeitura.png'
import cristoRedentor from './assets/cristo-redentor.jpg'
import ApiService from './services/api.js'
import ArrivalsChart from './components/charts/ArrivalsChart.jsx'
import SeasonalChart from './components/charts/SeasonalChart.jsx'
import './App.css'

function App() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [metrics, setMetrics] = useState(null)
  const [dailyArrivals, setDailyArrivals] = useState([])
  const [origins, setOrigins] = useState([])
  const [seasonalData, setSeasonalData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Carregar dados em paralelo
      const [
        metricsData,
        dailyData,
        originsData,
        seasonalAnalysis
      ] = await Promise.all([
        ApiService.getSummaryMetrics(),
        ApiService.getDailyArrivals(30),
        ApiService.getOriginsRanking(5),
        ApiService.getSeasonalAnalysis()
      ])

      setMetrics(metricsData)
      setDailyArrivals(dailyData.data || [])
      setOrigins(originsData.data || [])
      setSeasonalData(seasonalAnalysis.data || [])
    } catch (err) {
      console.error('Erro ao carregar dados:', err)
      setError('Erro ao carregar dados. Usando dados simulados.')
      
      // Fallback para dados simulados
      setMetrics({
        total_arrivals: 6130000,
        average_stay: 7.2,
        occupancy_rate: 78.4,
        lead_time: 45,
        revenue: 12300000,
        countries: 180,
        daily_arrivals: 2847,
        growth_rate: 15.2
      })
      
      setOrigins([
        { country: 'Brasil', country_code: 'BR', arrivals_2024: 4610000, growth_rate: -8.1, flag: '🇧🇷' },
        { country: 'Argentina', country_code: 'AR', arrivals_2024: 421000, growth_rate: 22.5, flag: '🇦🇷' },
        { country: 'Chile', country_code: 'CL', arrivals_2024: 290000, growth_rate: 35.1, flag: '🇨🇱' },
        { country: 'United States', country_code: 'US', arrivals_2024: 185000, growth_rate: 3.6, flag: '🇺🇸' },
        { country: 'France', country_code: 'FR', arrivals_2024: 75000, growth_rate: -19.4, flag: '🇫🇷' }
      ])
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M'
    } else if (num >= 1000) {
      return (num / 1000).toFixed(0) + 'K'
    }
    return num?.toString() || '0'
  }

  const formatCurrency = (num) => {
    return 'R$ ' + formatNumber(num)
  }

  const GrowthBadge = ({ growth }) => {
    const isPositive = growth > 0
    return (
      <Badge 
        variant={isPositive ? "default" : "destructive"}
        className={`ml-2 ${isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
      >
        {isPositive ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
        {isPositive ? '+' : ''}{growth}%
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando dados do observatório...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <img src={logoPrefeitura} alt="Prefeitura do Rio" className="h-10 w-auto" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Observatório de Turismo</h1>
                <p className="text-sm text-gray-600">Rio de Janeiro</p>
              </div>
            </div>
            <nav className="hidden md:flex space-x-8">
              <Button variant="ghost">Dashboard</Button>
              <Button variant="ghost">Dados</Button>
              <Button variant="ghost">Relatórios</Button>
              <Button variant="ghost">Parceiros</Button>
            </nav>
            <div className="text-sm text-gray-600">
              {currentTime.toLocaleTimeString('pt-BR')}
            </div>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-yellow-700">{error}</p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="rio-gradient-hero relative overflow-hidden">
        <div 
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url(${cristoRedentor})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center text-white">
            <div className="inline-block bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <span className="text-sm font-medium">Observatório Oficial</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              Turismo no<br />
              <span className="text-yellow-300">Rio de Janeiro</span>
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-blue-100 max-w-3xl mx-auto">
              A fonte oficial de dados turísticos da cidade maravilhosa. 
              Acompanhe indicadores, tendências e insights em tempo real.
            </p>
            
            {/* Métricas principais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-3xl md:text-4xl font-bold text-yellow-300">
                  {formatNumber(metrics?.total_arrivals)}
                </div>
                <div className="text-sm text-blue-100 mt-1">Visitantes/ano</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-3xl md:text-4xl font-bold text-yellow-300">
                  {metrics?.average_stay}
                </div>
                <div className="text-sm text-blue-100 mt-1">Dias médios</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 text-center">
                <div className="text-3xl md:text-4xl font-bold text-yellow-300">
                  {metrics?.occupancy_rate}%
                </div>
                <div className="text-sm text-blue-100 mt-1">Ocupação</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dados em Tempo Real */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-8 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center text-blue-900">
              <BarChart3 className="w-5 h-5 mr-2" />
              Dados em Tempo Real
            </CardTitle>
            <CardDescription>
              Informações atualizadas diariamente de fontes confiáveis
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Chegadas hoje</span>
                <span className="text-2xl font-bold text-green-600">+{metrics?.daily_arrivals?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Ocupação atual</span>
                <span className="text-2xl font-bold text-blue-600">{metrics?.occupancy_rate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Receita estimada</span>
                <span className="text-2xl font-bold text-orange-600">{formatCurrency(metrics?.revenue)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dashboard Principal */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard de Turismo</h2>
          <p className="text-gray-600 mb-8">
            Acompanhe os principais indicadores do turismo no Rio de Janeiro em tempo real
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Chegadas Totais */}
            <Card className="card-hover fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Chegadas Totais</CardTitle>
                <Plane className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatNumber(metrics?.total_arrivals)}</div>
                <p className="text-xs text-muted-foreground">Total de chegadas em 2024</p>
                <GrowthBadge growth={metrics?.growth_rate || 0} />
              </CardContent>
            </Card>

            {/* Permanência Média */}
            <Card className="card-hover fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Permanência Média</CardTitle>
                <Calendar className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.average_stay} dias</div>
                <p className="text-xs text-muted-foreground">Tempo médio de estadia</p>
                <GrowthBadge growth={1.4} />
              </CardContent>
            </Card>

            {/* Lead Time */}
            <Card className="card-hover fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Lead Time</CardTitle>
                <Clock className="h-4 w-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.lead_time} dias</div>
                <p className="text-xs text-muted-foreground">Antecedência média de compra</p>
                <GrowthBadge growth={-3.1} />
              </CardContent>
            </Card>

            {/* Ocupação Hoteleira */}
            <Card className="card-hover fade-in">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Ocupação Hoteleira</CardTitle>
                <Hotel className="h-4 w-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.occupancy_rate}%</div>
                <p className="text-xs text-muted-foreground">Taxa de ocupação atual</p>
                <GrowthBadge growth={5.2} />
              </CardContent>
            </Card>
          </div>

          {/* Gráficos */}
          <Tabs defaultValue="arrivals" className="mb-8">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="arrivals">Chegadas Diárias</TabsTrigger>
              <TabsTrigger value="seasonal">Análise Sazonal</TabsTrigger>
            </TabsList>
            <TabsContent value="arrivals" className="mt-6">
              <ArrivalsChart data={dailyArrivals} />
            </TabsContent>
            <TabsContent value="seasonal" className="mt-6">
              <SeasonalChart data={seasonalData} />
            </TabsContent>
          </Tabs>

          {/* Principais Origens */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="w-5 h-5 mr-2" />
                Principais Origens de Turistas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {origins.map((origin, index) => (
                  <div key={origin.country_code || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{origin.flag}</span>
                      <div>
                        <div className="font-medium">{origin.country}</div>
                        <div className="text-sm text-gray-600">{formatNumber(origin.arrivals_2024)} visitantes</div>
                      </div>
                    </div>
                    <GrowthBadge growth={origin.growth_rate} />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tempo de Permanência */}
          <Card>
            <CardHeader>
              <CardTitle>Tempo de Permanência</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span>1 noite</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '2.4%'}}></div>
                    </div>
                    <span className="text-sm font-medium">2.4%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>2-3 noites</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '13.4%'}}></div>
                    </div>
                    <span className="text-sm font-medium">13.4%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>4-5 noites</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '22.6%'}}></div>
                    </div>
                    <span className="text-sm font-medium">22.6%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span>Mais de 22 noites</span>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{width: '10%'}}></div>
                    </div>
                    <span className="text-sm font-medium">10.0%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-semibold mb-4">Nossos Parceiros</h3>
              <p className="text-gray-400">
                Fontes confiáveis de dados que tornam possível este observatório
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Fontes de Dados</h3>
              <ul className="space-y-2 text-gray-400">
                <li>• ForwardKeys - Inteligência de viagens aéreas</li>
                <li>• Booking.com - Reservas hoteleiras</li>
                <li>• Airbnb - Hospedagem alternativa</li>
                <li>• Mastercard - Insights de gastos</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Desenvolvido por</h3>
              <p className="text-gray-400">
                Secretaria Municipal de Turismo<br />
                Prefeitura do Rio de Janeiro
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Prefeitura do Rio de Janeiro. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App

