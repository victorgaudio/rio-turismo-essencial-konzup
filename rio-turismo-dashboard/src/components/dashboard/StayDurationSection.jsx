import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Timer, PieChart, Calendar, BarChart3 } from 'lucide-react'
import TimeSelector from '../controls/TimeSelector.jsx'
import StayHistogram from '../charts/StayHistogram.jsx'
import SunburstChart from '../charts/SunburstChart.jsx'
import WeeklyPatternChart from '../charts/WeeklyPatternChart.jsx'
import ApiService from '../../services/api.js'
import { formatAirportWithCity } from '../../utils/airportCodes.js'

const StayDurationSection = () => {
  const [timePeriod, setTimePeriod] = useState('current')
  const [stayData, setStayData] = useState([])
  const [sunburstData, setSunburstData] = useState([])
  const [weeklyData, setWeeklyData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStayData()
  }, [timePeriod])

  const loadStayData = async () => {
    try {
      setLoading(true)
      const [histogram, sunburst, weekly] = await Promise.all([
        loadHistogramData(),
        loadSunburstData(),
        loadWeeklyPatternData()
      ])
      
      setStayData(histogram)
      setSunburstData(sunburst)
      setWeeklyData(weekly)
    } catch (error) {
      console.error('Erro ao carregar dados de permanência:', error)
      // Fallback para dados simulados
      setStayData(generateMockHistogramData())
      setSunburstData(generateMockSunburstData())
      setWeeklyData(generateMockWeeklyData())
    } finally {
      setLoading(false)
    }
  }

  const loadHistogramData = async () => {
    // Simular distribuição de permanência baseada em padrões reais
    return [
      { duration: '1-2 dias', percentage: 15.3, count: 156000, type: 'very_short', color: '#ef4444' },
      { duration: '3-4 dias', percentage: 28.7, count: 292000, type: 'short', color: '#f97316' },
      { duration: '5-7 dias', percentage: 35.2, count: 358000, type: 'medium', color: '#eab308' },
      { duration: '8-14 dias', percentage: 16.8, count: 171000, type: 'long', color: '#22c55e' },
      { duration: '15+ dias', percentage: 4.0, count: 41000, type: 'very_long', color: '#3b82f6' }
    ]
  }

  const loadSunburstData = async () => {
    return {
      name: 'Rio de Janeiro',
      children: [
        {
          name: 'Brasil',
          value: 4610000,
          children: [
                    { name: `${formatAirportWithCity('GRU')} - 2-3 dias`, value: 2100000, stay: 'short' },
        { name: `${formatAirportWithCity('CNF')} - 4-5 dias`, value: 800000, stay: 'medium' },
        { name: `${formatAirportWithCity('REC')} - 5-7 dias`, value: 650000, stay: 'medium' },
        { name: `${formatAirportWithCity('SSA')} - 3-4 dias`, value: 560000, stay: 'short' },
            { name: 'Outros - 3-5 dias', value: 500000, stay: 'medium' }
          ]
        },
        {
          name: 'Argentina',
          value: 421000,
          children: [
            { name: `${formatAirportWithCity('EZE')} - 5-8 dias`, value: 280000, stay: 'long' },
            { name: 'Outros - 4-6 dias', value: 141000, stay: 'medium' }
          ]
        },
        {
          name: 'Chile',
          value: 290000,
          children: [
            { name: `${formatAirportWithCity('SCL')} - 6-9 dias`, value: 220000, stay: 'long' },
            { name: 'Outros - 5-7 dias', value: 70000, stay: 'medium' }
          ]
        },
        {
          name: 'Estados Unidos',
          value: 185000,
          children: [
            { name: 'Vários - 7-12 dias', value: 185000, stay: 'very_long' }
          ]
        },
        {
          name: 'França',
          value: 75000,
          children: [
            { name: 'CDG - 10-15 dias', value: 75000, stay: 'very_long' }
          ]
        }
      ]
    }
  }

  const loadWeeklyPatternData = async () => {
    const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
    
    return daysOfWeek.map((day, index) => {
      // Simular padrões: fins de semana = mais chegadas de lazer (estadia longa)
      const isWeekend = index === 0 || index === 6
      const isFriday = index === 5
      
      let leisurePercentage = 25
      let businessPercentage = 75
      
      if (isWeekend) {
        leisurePercentage = 65
        businessPercentage = 35
      } else if (isFriday) {
        leisurePercentage = 45
        businessPercentage = 55
      }
      
      const totalArrivals = 12000 + (isWeekend ? 8000 : 0) + (isFriday ? 4000 : 0)
      
      return {
        day,
        dayIndex: index,
        totalArrivals,
        leisure: Math.round(totalArrivals * leisurePercentage / 100),
        business: Math.round(totalArrivals * businessPercentage / 100),
        leisurePercentage,
        businessPercentage,
        inferredStay: isWeekend ? '5-8 dias' : isFriday ? '3-5 dias' : '1-3 dias'
      }
    })
  }

  const generateMockHistogramData = () => {
    return [
      { duration: '1-2 dias', percentage: 15.3, count: 156000, type: 'very_short', color: '#ef4444' },
      { duration: '3-4 dias', percentage: 28.7, count: 292000, type: 'short', color: '#f97316' },
      { duration: '5-7 dias', percentage: 35.2, count: 358000, type: 'medium', color: '#eab308' },
      { duration: '8-14 dias', percentage: 16.8, count: 171000, type: 'long', color: '#22c55e' },
      { duration: '15+ dias', percentage: 4.0, count: 41000, type: 'very_long', color: '#3b82f6' }
    ]
  }

  const generateMockSunburstData = () => {
    return {
      name: 'Rio de Janeiro',
      children: [
        {
          name: 'Brasil',
          value: 4610000,
          children: [
                    { name: `${formatAirportWithCity('GRU')} - 2-3 dias`, value: 2100000, stay: 'short' },
        { name: `${formatAirportWithCity('CNF')} - 4-5 dias`, value: 800000, stay: 'medium' },
        { name: `${formatAirportWithCity('REC')} - 5-7 dias`, value: 650000, stay: 'medium' }
          ]
        },
        {
          name: 'Argentina',
          value: 421000,
          children: [
            { name: `${formatAirportWithCity('EZE')} - 5-8 dias`, value: 280000, stay: 'long' }
          ]
        }
      ]
    }
  }

  const generateMockWeeklyData = () => {
    const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
    
    return daysOfWeek.map((day, index) => {
      const isWeekend = index === 0 || index === 6
      const totalArrivals = 12000 + (isWeekend ? 8000 : 0)
      const leisurePercentage = isWeekend ? 65 : 25
      
      return {
        day,
        totalArrivals,
        leisure: Math.round(totalArrivals * leisurePercentage / 100),
        business: Math.round(totalArrivals * (100 - leisurePercentage) / 100),
        leisurePercentage,
        inferredStay: isWeekend ? '5-8 dias' : '1-3 dias'
      }
    })
  }

  return (
    <section id="stay-duration" className="mb-12">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <Timer className="w-6 h-6 text-yellow-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Tempo de Permanência no Destino
            </h2>
            <p className="text-gray-600">
              Análise inferida baseada em padrões de chegada e origens
            </p>
          </div>
        </div>

        <TimeSelector
          selectedPeriod={timePeriod}
          onPeriodChange={setTimePeriod}
          showEventFilter={false}
        />
      </div>

      <Tabs defaultValue="distribution" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="distribution" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Distribuição
          </TabsTrigger>
          <TabsTrigger value="segments" className="flex items-center gap-2">
            <PieChart className="w-4 h-4" />
            Por Origem
          </TabsTrigger>
          <TabsTrigger value="patterns" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Padrões Semanais
          </TabsTrigger>
        </TabsList>

        <TabsContent value="distribution" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Tempo de Permanência</CardTitle>
              <CardDescription>
                Baseado em análise de padrões de chegada e perfil de turistas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StayHistogram 
                data={stayData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Permanência por País e Aeroporto de Origem</CardTitle>
              <CardDescription>
                Drill-down hierárquico: País → Aeroporto → Duração estimada
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SunburstChart 
                data={sunburstData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="patterns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Padrão de Chegadas por Dia da Semana</CardTitle>
              <CardDescription>
                Inferência de permanência baseada em comportamento de chegada
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WeeklyPatternChart 
                data={weeklyData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </section>
  )
}

export default StayDurationSection