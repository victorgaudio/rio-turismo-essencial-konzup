import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Plane, Calendar, Star } from 'lucide-react'
import TimeSelector from '../controls/TimeSelector.jsx'
import PerformanceBadge from '../common/PerformanceBadge.jsx'
import ArrivalsChart from '../charts/ArrivalsChart.jsx'
import SeasonalHeatmap from '../charts/SeasonalHeatmap.jsx'
import EventsCards from '../charts/EventsCards.jsx'
import ApiService from '../../services/api.js'

const ArrivalsSection = () => {
  const [timePeriod, setTimePeriod] = useState('current')
  const [arrivalsData, setArrivalsData] = useState([])
  const [heatmapData, setHeatmapData] = useState([])
  const [eventsData, setEventsData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadArrivalsData()
  }, [timePeriod])

  const loadArrivalsData = async () => {
    try {
      setLoading(true)
      const [dailyData, seasonalData, eventsAnalysis] = await Promise.all([
        ApiService.getDailyArrivals(30),
        ApiService.getSeasonalAnalysis(),
        loadEventsData()
      ])
      
      setArrivalsData(dailyData.data || [])
      setHeatmapData(seasonalData.data || [])
      setEventsData(eventsAnalysis)
    } catch (error) {
      console.error('Erro ao carregar dados de chegadas:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadEventsData = async () => {
    try {
      const [carnavalData, reveillonData] = await Promise.all([
        ApiService.getEventAnalysis('carnival', 2024),
        ApiService.getEventAnalysis('reveillon', 2024)
      ])
      
      return [
        {
          name: 'Carnaval 2024',
          period: 'Fev 10-17',
          arrivals: carnavalData.summary?.total_arrivals || 0,
          growth: 12.5,
          peak: carnavalData.summary?.peak_arrivals || 0,
          icon: '🎭',
          color: 'from-yellow-400 to-orange-500'
        },
        {
          name: 'Réveillon 2024',
          period: 'Dez 25 - Jan 5',
          arrivals: reveillonData.summary?.total_arrivals || 0,
          growth: 8.3,
          peak: reveillonData.summary?.peak_arrivals || 0,
          icon: '🎆',
          color: 'from-blue-400 to-purple-500'
        },
        {
          name: 'Rock in Rio',
          period: 'Set 13-22',
          arrivals: 185000,
          growth: 25.1,
          peak: 28500,
          icon: '🎸',
          color: 'from-red-400 to-pink-500'
        }
      ]
    } catch (error) {
      console.error('Erro ao carregar dados de eventos:', error)
      return []
    }
  }

  return (
    <section id="arrivals" className="mb-12">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Plane className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Chegadas e Partidas de Passageiros
            </h2>
            <p className="text-gray-600">
              Análise de fluxo de turistas em períodos estratégicos
            </p>
          </div>
        </div>

        <TimeSelector
          selectedPeriod={timePeriod}
          onPeriodChange={setTimePeriod}
          showEventFilter={true}
        />
      </div>

      <Tabs defaultValue="timeline" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="timeline" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Linha Temporal
          </TabsTrigger>
          <TabsTrigger value="heatmap" className="flex items-center gap-2">
            <Star className="w-4 h-4" />
            Mapa Sazonal
          </TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-2">
            <Plane className="w-4 h-4" />
            Eventos Especiais
          </TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Chegadas Diárias - Últimos 30 Dias</span>
                <PerformanceBadge value={15.2} />
              </CardTitle>
              <CardDescription>
                Evolução temporal com destaque para eventos e tendências
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ArrivalsChart 
                data={arrivalsData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="heatmap" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sazonalidade por Mês e Dia da Semana</CardTitle>
              <CardDescription>
                Padrões de demanda ao longo do ano - identificação de picos e vales
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SeasonalHeatmap 
                data={heatmapData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <EventsCards 
              events={eventsData} 
              loading={loading}
              period={timePeriod}
            />
          </div>
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default ArrivalsSection