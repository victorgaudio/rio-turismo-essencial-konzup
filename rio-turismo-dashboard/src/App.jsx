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
  Loader2,
  Eye,
  Zap,
  Network,
  Timer,
  ShoppingCart
} from 'lucide-react'
import logoPrefeitura from './assets/logo-prefeitura.png'
import cristoRedentor from './assets/cristo-redentor.jpg'
import ApiService from './services/api.js'

// Componentes das seções
import ArrivalsSection from './components/dashboard/ArrivalsSection.jsx'
import ForecastsSection from './components/dashboard/ForecastsSection.jsx'
import CapacitySection from './components/dashboard/CapacitySection.jsx'
import StayDurationSection from './components/dashboard/StayDurationSection.jsx'
import LeadTimeSection from './components/dashboard/LeadTimeSection.jsx'

// Componentes de controle
import TimeSelector from './components/controls/TimeSelector.jsx'
import PerformanceBadge from './components/common/PerformanceBadge.jsx'

import './App.css'

function App() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [metrics, setMetrics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeSection, setActiveSection] = useState('arrivals')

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

      // Carregar apenas métricas principais para o header
      const metricsData = await ApiService.getSummaryMetrics()
      setMetrics(metricsData)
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
    } finally {
      setLoading(false)
    }
  }

  // Navegação entre seções
  const sections = [
    { id: 'arrivals', label: 'Chegadas & Partidas', icon: Plane, color: 'blue' },
    { id: 'forecasts', label: 'Previsões', icon: Zap, color: 'purple' },
    { id: 'capacity', label: 'Malha Aérea', icon: Network, color: 'green' },
    { id: 'stay', label: 'Permanência', icon: Timer, color: 'yellow' },
    { id: 'leadtime', label: 'Lead Time', icon: ShoppingCart, color: 'orange' }
  ]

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

  const scrollToSection = (sectionId) => {
    setActiveSection(sectionId)
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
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
            <nav className="hidden lg:flex space-x-2">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <Button
                    key={section.id}
                    variant={activeSection === section.id ? "default" : "ghost"}
                    size="sm"
                    onClick={() => scrollToSection(section.id)}
                    className={`flex items-center gap-2 ${
                      activeSection === section.id ? 'bg-blue-600 text-white' : ''
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-xs">{section.label}</span>
                  </Button>
                )
              })}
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

        {/* Seções do Dashboard */}
      <div className="space-y-16">
        {/* Seção 1: Chegadas e Partidas */}
        <ArrivalsSection />

        {/* Seção 2: Previsões */}
        <ForecastsSection />

        {/* Seção 3: Malha Aérea */}
        <CapacitySection />

        {/* Seção 4: Tempo de Permanência */}
        <StayDurationSection />

        {/* Seção 5: Lead Time */}
        <LeadTimeSection />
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

