import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Zap, Target, AlertTriangle } from 'lucide-react'
import TimeSelector from '../controls/TimeSelector.jsx'
import ConfidenceAreaChart from '../charts/ConfidenceAreaChart.jsx'
import CapacityGauges from '../charts/CapacityGauges.jsx'
import AlertsTable from '../charts/AlertsTable.jsx'
import ApiService from '../../services/api.js'
import { formatAirportWithCity } from '../../utils/airportCodes.js'

const ForecastsSection = () => {
  const [forecastPeriod, setForecastPeriod] = useState('30days')
  const [forecastData, setForecastData] = useState([])
  const [capacityData, setCapacityData] = useState([])
  const [alertsData, setAlertsData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadForecastData()
  }, [forecastPeriod])

  const loadForecastData = async () => {
    try {
      setLoading(true)
      
      // Usar o método correto da API
      const forecastResponse = await ApiService.getForecastData()
      const capacityData = loadCapacityData()
      const alertsData = loadAlertsData()
      
      setForecastData(forecastResponse?.predictions || [])
      setCapacityData(capacityData || [])
      setAlertsData(alertsData || [])
    } catch (error) {
      console.error('Erro ao carregar previsões:', error)
      // Dados simulados para fallback
      setForecastData(generateMockForecastData() || [])
      setCapacityData(generateMockCapacityData() || [])
      setAlertsData(generateMockAlertsData() || [])
    } finally {
      setLoading(false)
    }
  }

  const loadCapacityData = () => {
    // Simular dados de capacidade por aeroporto
    const data = [
      { airport: 'GRU', capacity: 85, predicted: 72, status: 'normal', trend: 5.2 },
      { airport: 'CNF', capacity: 78, predicted: 65, status: 'normal', trend: 2.1 },
      { airport: formatAirportWithCity('SCL'), capacity: 92, predicted: 88, status: 'warning', trend: 15.3 },
      { airport: 'EZE', capacity: 68, predicted: 58, status: 'normal', trend: -3.1 },
      { airport: formatAirportWithCity('REC'), capacity: 95, predicted: 91, status: 'critical', trend: 22.7 },
      { airport: 'SSA', capacity: 73, predicted: 69, status: 'normal', trend: 8.4 }
    ]
// Dados de capacidade criados
    return data
  }

  const loadAlertsData = () => {
    return [
      {
        type: 'opportunity',
        priority: 'high',
        airport: formatAirportWithCity('SCL'),
        message: 'Capacidade disponível para expansão de voos',
        impact: 'Alto potencial de crescimento (+25%)',
        action: 'Negociar com companhias chilenas'
      },
      {
        type: 'warning',
        priority: 'critical',
        airport: formatAirportWithCity('REC'),
        message: 'Risco de saturação durante alta temporada',
        impact: 'Possível perda de 15% das chegadas',
        action: 'Expandir capacidade ou redistribuir voos'
      },
      {
        type: 'info',
        priority: 'medium',
        airport: formatAirportWithCity('EZE'),
        message: 'Declínio sazonal dentro do esperado',
        impact: 'Redução temporária de 8%',
        action: 'Monitorar tendência nos próximos 30 dias'
      }
    ]
  }

  const generateMockForecastData = () => {
    const dates = []
    const baseDate = new Date()
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(baseDate)
      date.setDate(baseDate.getDate() + i)
      
      const baseValue = 2500 + Math.sin(i / 7) * 500 // Padrão semanal
      const trend = i * 10 // Tendência de crescimento
      
      dates.push({
        date: date.toISOString().split('T')[0],
        predicted: Math.round(baseValue + trend),
        lower: Math.round(baseValue + trend - 300),
        upper: Math.round(baseValue + trend + 300),
        confidence: 85 - (i * 0.5) // Confiança diminui com o tempo
      })
    }
    
    return dates
  }

  const generateMockCapacityData = () => {
    return [
      { airport: 'GRU', capacity: 85, predicted: 72, status: 'normal', trend: 5.2 },
      { airport: 'CNF', capacity: 78, predicted: 65, status: 'normal', trend: 2.1 },
      { airport: formatAirportWithCity('SCL'), capacity: 92, predicted: 88, status: 'warning', trend: 15.3 },
      { airport: 'EZE', capacity: 68, predicted: 58, status: 'normal', trend: -3.1 },
      { airport: formatAirportWithCity('REC'), capacity: 95, predicted: 91, status: 'critical', trend: 22.7 },
      { airport: 'SSA', capacity: 73, predicted: 69, status: 'normal', trend: 8.4 }
    ]
  }

  const generateMockAlertsData = () => {
    return [
      {
        type: 'opportunity',
        priority: 'high',
        airport: formatAirportWithCity('SCL'),
        message: 'Capacidade disponível para expansão de voos',
        impact: 'Alto potencial de crescimento (+25%)',
        action: 'Negociar com companhias chilenas'
      },
      {
        type: 'warning',
        priority: 'critical',
        airport: formatAirportWithCity('REC'),
        message: 'Risco de saturação durante alta temporada',
        impact: 'Possível perda de 15% das chegadas',
        action: 'Expandir capacidade ou redistribuir voos'
      }
    ]
  }

  const periodOptions = [
    { id: '30days', label: 'Próximos 30 dias' },
    { id: '3months', label: 'Próximos 3 meses' },
    { id: '6months', label: 'Próximos 6 meses' }
  ]

  return (
    <section id="forecasts" className="mb-12">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Zap className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Previsões de Chegadas Futuras
            </h2>
            <p className="text-gray-600">
              Projeções baseadas em inteligência de dados e sazonalidade
            </p>
          </div>
        </div>

        {/* Controles específicos para previsões */}
        <Card className="mb-6 bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex gap-2">
                {periodOptions.map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setForecastPeriod(option.id)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      forecastPeriod === option.id
                        ? 'bg-purple-600 text-white shadow-lg'
                        : 'bg-white text-purple-600 border border-purple-200 hover:bg-purple-50'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="text-xs text-gray-600">
                🤖 Baseado em IA preditiva e padrões sazonais
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="projections" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="projections" className="flex items-center gap-2">
            <Target className="w-4 h-4" />
            Projeções
          </TabsTrigger>
          <TabsTrigger value="capacity" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Capacidade
          </TabsTrigger>
          <TabsTrigger value="alerts" className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            Alertas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="projections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Projeção com Intervalo de Confiança</CardTitle>
              <CardDescription>
                Previsão de chegadas com bandas de incerteza - atualizada diariamente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ConfidenceAreaChart 
                data={forecastData} 
                loading={loading}
                period={forecastPeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="capacity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Capacidade vs Demanda Prevista</CardTitle>
              <CardDescription>
                Monitoramento de saturação por aeroporto de origem
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CapacityGauges 
                data={capacityData} 
                loading={loading}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Alertas e Oportunidades</CardTitle>
              <CardDescription>
                Insights acionáveis para gestão proativa da malha aérea
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AlertsTable 
                data={alertsData} 
                loading={loading}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default ForecastsSection