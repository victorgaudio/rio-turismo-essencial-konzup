import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Network, BarChart3, Calendar } from 'lucide-react'
import TimeSelector from '../controls/TimeSelector.jsx'
import CapacityBarChart from '../charts/CapacityBarChart.jsx'
import NetworkGraph from '../charts/NetworkGraph.jsx'
import CapacityCalendar from '../charts/CapacityCalendar.jsx'
import ApiService from '../../services/api.js'
import { formatAirportWithCity } from '../../utils/airportCodes.js'

const CapacitySection = () => {
  const [timePeriod, setTimePeriod] = useState('current')
  const [capacityData, setCapacityData] = useState([])
  const [networkData, setNetworkData] = useState([])
  const [calendarData, setCalendarData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadCapacityData()
  }, [timePeriod])

  const loadCapacityData = async () => {
    try {
      setLoading(true)
      const [capacity, network, calendar] = await Promise.all([
        loadMonthlyCapacity(),
        loadNetworkData(),
        loadCalendarData()
      ])
      
      setCapacityData(capacity)
      setNetworkData(network)
      setCalendarData(calendar)
    } catch (error) {
      console.error('Erro ao carregar dados de capacidade:', error)
      // Fallback para dados simulados
      setCapacityData(generateMockCapacityData())
      setNetworkData(generateMockNetworkData())
      setCalendarData(generateMockCalendarData())
    } finally {
      setLoading(false)
    }
  }

  const loadMonthlyCapacity = async () => {
    // Simular dados de capacidade mensal por aeroporto
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
    
    return months.map((month, index) => {
      const data = { month }
      airports.forEach(airport => {
        // Simular variação sazonal
        const baseCapacity = 8000 + Math.sin(index / 12 * 2 * Math.PI) * 2000
        const variation = (Math.random() - 0.5) * 1000
        data[airport] = Math.round(baseCapacity + variation)
      })
      return data
    })
  }

  const loadNetworkData = async () => {
    return {
      center: { id: 'RIO', name: 'Rio de Janeiro', x: 250, y: 250, size: 80 },
      nodes: [
        { id: 'GRU', name: formatAirportWithCity('GRU'), x: 150, y: 200, size: 60, volume: 45000, growth: 8.2 },
        { id: 'CNF', name: formatAirportWithCity('CNF'), x: 180, y: 280, size: 35, volume: 18000, growth: 12.5 },
        { id: 'SCL', name: formatAirportWithCity('SCL'), x: 120, y: 350, size: 45, volume: 28000, growth: 25.1 },
        { id: 'EZE', name: formatAirportWithCity('EZE'), x: 200, y: 380, size: 50, volume: 32000, growth: 15.7 },
        { id: 'REC', name: formatAirportWithCity('REC'), x: 280, y: 150, size: 30, volume: 15000, growth: 5.3 },
        { id: 'SSA', name: formatAirportWithCity('SSA'), x: 220, y: 180, size: 25, volume: 12000, growth: 3.8 }
      ]
    }
  }

  const loadCalendarData = async () => {
    const calendar = []
    const today = new Date()
    
    for (let i = 0; i < 90; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      
      // Simular intensidade baseada no dia da semana e eventos
      let intensity = 50 + Math.random() * 30
      if (date.getDay() === 0 || date.getDay() === 6) intensity += 20 // Fins de semana
      if (date.getMonth() === 1) intensity += 25 // Carnaval
      if (date.getMonth() === 11) intensity += 30 // Réveillon
      
      calendar.push({
        date: date.toISOString().split('T')[0],
        intensity: Math.min(100, Math.round(intensity)),
        flights: Math.round(intensity * 0.8),
        status: intensity > 80 ? 'high' : intensity > 60 ? 'medium' : 'low'
      })
    }
    
    return calendar
  }

  const generateMockCapacityData = () => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
    const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
    
    return months.map((month, index) => {
      const data = { month }
      airports.forEach(airport => {
        const baseCapacity = 8000 + Math.sin(index / 12 * 2 * Math.PI) * 2000
        data[airport] = Math.round(baseCapacity + (Math.random() - 0.5) * 1000)
      })
      return data
    })
  }

  const generateMockNetworkData = () => {
    return {
      center: { id: 'RIO', name: 'Rio de Janeiro', x: 250, y: 250, size: 80 },
      nodes: [
        { id: 'GRU', name: formatAirportWithCity('GRU'), x: 150, y: 200, size: 60, volume: 45000, growth: 8.2 },
        { id: 'CNF', name: formatAirportWithCity('CNF'), x: 180, y: 280, size: 35, volume: 18000, growth: 12.5 },
        { id: 'SCL', name: formatAirportWithCity('SCL'), x: 120, y: 350, size: 45, volume: 28000, growth: 25.1 },
        { id: 'EZE', name: formatAirportWithCity('EZE'), x: 200, y: 380, size: 50, volume: 32000, growth: 15.7 },
        { id: 'REC', name: formatAirportWithCity('REC'), x: 280, y: 150, size: 30, volume: 15000, growth: 5.3 },
        { id: 'SSA', name: formatAirportWithCity('SSA'), x: 220, y: 180, size: 25, volume: 12000, growth: 3.8 }
      ]
    }
  }

  const generateMockCalendarData = () => {
    const calendar = []
    const today = new Date()
    
    for (let i = 0; i < 90; i++) {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      
      let intensity = 50 + Math.random() * 30
      if (date.getDay() === 0 || date.getDay() === 6) intensity += 20
      
      calendar.push({
        date: date.toISOString().split('T')[0],
        intensity: Math.min(100, Math.round(intensity)),
        flights: Math.round(intensity * 0.8),
        status: intensity > 80 ? 'high' : intensity > 60 ? 'medium' : 'low'
      })
    }
    
    return calendar
  }

  return (
    <section id="capacity" className="mb-12">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-100 rounded-lg">
            <Network className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Malha Aérea e Capacidade
            </h2>
            <p className="text-gray-600">
              Monitoramento de assentos ofertados e frequência de voos
            </p>
          </div>
        </div>

        <TimeSelector
          selectedPeriod={timePeriod}
          onPeriodChange={setTimePeriod}
          showEventFilter={false}
        />
      </div>

      <Tabs defaultValue="capacity" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="capacity" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Capacidade Mensal
          </TabsTrigger>
          <TabsTrigger value="network" className="flex items-center gap-2">
            <Network className="w-4 h-4" />
            Rede de Rotas
          </TabsTrigger>
          <TabsTrigger value="calendar" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Calendário
          </TabsTrigger>
        </TabsList>

        <TabsContent value="capacity" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Capacidade por Aeroporto ao Longo do Ano</CardTitle>
              <CardDescription>
                Assentos ofertados mensalmente - identificação de expansões e cortes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CapacityBarChart 
                data={capacityData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="network" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Diagrama de Rede - Rio ↔ Origens</CardTitle>
              <CardDescription>
                Visualização interativa das conexões e intensidade de tráfego
              </CardDescription>
            </CardHeader>
            <CardContent>
              <NetworkGraph 
                data={networkData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Calendário de Capacidade - Próximos 90 Dias</CardTitle>
              <CardDescription>
                Vista temporal da capacidade programada e alertas de saturação
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CapacityCalendar 
                data={calendarData} 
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

export default CapacitySection