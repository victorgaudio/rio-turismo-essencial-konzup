import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { ShoppingCart, TrendingUp, Calendar, BarChart3 } from 'lucide-react'
import TimeSelector from '../controls/TimeSelector.jsx'
import LeadTimeDistribution from '../charts/LeadTimeDistribution.jsx'
import VolatilityHeatmap from '../charts/VolatilityHeatmap.jsx'
import CampaignTimeline from '../charts/CampaignTimeline.jsx'
import ApiService from '../../services/api.js'
import { formatAirportWithCity } from '../../utils/airportCodes.js'

const LeadTimeSection = () => {
  const [timePeriod, setTimePeriod] = useState('current')
  const [leadTimeData, setLeadTimeData] = useState([])
  const [volatilityData, setVolatilityData] = useState([])
  const [campaignData, setCampaignData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadLeadTimeData()
  }, [timePeriod])

  const loadLeadTimeData = async () => {
    try {
      setLoading(true)
      const [distribution, volatility, campaigns] = await Promise.all([
        loadDistributionData(),
        loadVolatilityData(),
        loadCampaignData()
      ])
      
      setLeadTimeData(distribution)
      setVolatilityData(volatility)
      setCampaignData(campaigns)
    } catch (error) {
      console.error('Erro ao carregar dados de lead time:', error)
      // Fallback para dados simulados
      setLeadTimeData(generateMockDistributionData())
      setVolatilityData(generateMockVolatilityData())
      setCampaignData(generateMockCampaignData())
    } finally {
      setLoading(false)
    }
  }

  const loadDistributionData = async () => {
    // Simular distribuição de lead time baseada em volatilidade da demanda
    return [
      { 
        range: '0-7 dias', 
        percentage: 22.5, 
        volume: 228000, 
        pattern: 'Última hora',
        description: 'Reservas impulsivas, alta volatilidade de demanda',
        color: '#ef4444'
      },
      { 
        range: '8-21 dias', 
        percentage: 35.8, 
        volume: 363000, 
        pattern: 'Curto prazo',
        description: 'Decisões rápidas, eventos específicos',
        color: '#f97316'
      },
      { 
        range: '22-60 dias', 
        percentage: 28.3, 
        volume: 287000, 
        pattern: 'Planejamento médio',
        description: 'Planejamento normal, boa janela para campanhas',
        color: '#eab308'
      },
      { 
        range: '61-120 dias', 
        percentage: 10.8, 
        volume: 109000, 
        pattern: 'Antecipado',
        description: 'Planejamento cuidadoso, viagens especiais',
        color: '#22c55e'
      },
      { 
        range: '120+ dias', 
        percentage: 2.6, 
        volume: 26000, 
        pattern: 'Muito antecipado',
        description: 'Eventos grandes, grupos organizados',
        color: '#3b82f6'
      }
    ]
  }

  const loadVolatilityData = async () => {
    // Gerar mapa de volatilidade (semanas x aeroportos)
    const weeks = []
    const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
    
    for (let week = 1; week <= 52; week++) {
      const weekData = { week: `S${week.toString().padStart(2, '0')}` }
      
      airports.forEach(airport => {
        // Simular volatilidade baseada em sazonalidade
        let volatility = 30 + Math.random() * 40
        
        // Picos sazonais
        if (week >= 6 && week <= 8) volatility += 30 // Carnaval
        if (week >= 51 || week <= 2) volatility += 25 // Réveillon
        if (week >= 20 && week <= 22) volatility += 15 // Festa Junina
        if (week >= 38 && week <= 40) volatility += 20 // Rock in Rio
        
        weekData[airport] = Math.min(100, Math.round(volatility))
      })
      
      weeks.push(weekData)
    }
    
    return weeks
  }

  const loadCampaignData = async () => {
    return [
      {
        month: 'Janeiro',
        events: ['Réveillon (pós)', 'Verão RJ'],
        campaigns: [
          { 
            market: 'Brasil', 
            timing: '2-3 semanas antes', 
            leadTime: 'Curto',
            budget: 'Alto',
            focus: 'Última chance para o verão'
          },
          { 
            market: 'Argentina', 
            timing: '30-45 dias antes', 
            leadTime: 'Médio',
            budget: 'Médio',
            focus: 'Escape do calor'
          }
        ]
      },
      {
        month: 'Fevereiro',
        events: ['Carnaval'],
        campaigns: [
          { 
            market: 'Internacional', 
            timing: '60-90 dias antes', 
            leadTime: 'Longo',
            budget: 'Muito Alto',
            focus: 'Experiência única do Carnaval'
          },
          { 
            market: 'Brasil', 
            timing: '15-30 dias antes', 
            leadTime: 'Médio',
            budget: 'Alto',
            focus: 'Pacotes de última hora'
          }
        ]
      },
      {
        month: 'Março',
        events: ['Pós-Carnaval'],
        campaigns: [
          { 
            market: 'Corporativo', 
            timing: '30-60 dias antes', 
            leadTime: 'Médio',
            budget: 'Médio',
            focus: 'Reuniões e eventos de negócio'
          }
        ]
      },
      {
        month: 'Dezembro',
        events: ['Réveillon'],
        campaigns: [
          { 
            market: 'Internacional', 
            timing: '90-120 dias antes', 
            leadTime: 'Muito Longo',
            budget: 'Muito Alto',
            focus: 'Réveillon em Copacabana'
          },
          { 
            market: 'Brasil', 
            timing: '45-60 dias antes', 
            leadTime: 'Longo',
            budget: 'Alto',
            focus: 'Experiência única de fim de ano'
          }
        ]
      }
    ]
  }

  const generateMockDistributionData = () => {
    return [
      { range: '0-7 dias', percentage: 22.5, volume: 228000, pattern: 'Última hora', color: '#ef4444' },
      { range: '8-21 dias', percentage: 35.8, volume: 363000, pattern: 'Curto prazo', color: '#f97316' },
      { range: '22-60 dias', percentage: 28.3, volume: 287000, pattern: 'Planejamento médio', color: '#eab308' },
      { range: '61-120 dias', percentage: 10.8, volume: 109000, pattern: 'Antecipado', color: '#22c55e' },
      { range: '120+ dias', percentage: 2.6, volume: 26000, pattern: 'Muito antecipado', color: '#3b82f6' }
    ]
  }

  const generateMockVolatilityData = () => {
    const weeks = []
    const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
    
    for (let week = 1; week <= 12; week++) {
      const weekData = { week: `S${week.toString().padStart(2, '0')}` }
      airports.forEach(airport => {
        weekData[airport] = Math.round(30 + Math.random() * 40)
      })
      weeks.push(weekData)
    }
    
    return weeks
  }

  const generateMockCampaignData = () => {
    return [
      {
        month: 'Janeiro',
        events: ['Réveillon (pós)', 'Verão RJ'],
        campaigns: [
          { market: 'Brasil', timing: '2-3 semanas antes', leadTime: 'Curto', budget: 'Alto' },
          { market: 'Argentina', timing: '30-45 dias antes', leadTime: 'Médio', budget: 'Médio' }
        ]
      }
    ]
  }

  return (
    <section id="lead-time" className="mb-12">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-orange-100 rounded-lg">
            <ShoppingCart className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Lead Time - Antecedência de Compra
            </h2>
            <p className="text-gray-600">
              Análise inferida baseada em volatilidade e padrões de demanda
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
          <TabsTrigger value="volatility" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Volatilidade
          </TabsTrigger>
          <TabsTrigger value="campaigns" className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Campanhas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="distribution" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Lead Time Estimado</CardTitle>
              <CardDescription>
                Baseado em análise de volatilidade da demanda e padrões de reserva
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LeadTimeDistribution 
                data={leadTimeData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="volatility" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mapa de Volatilidade da Demanda</CardTitle>
              <CardDescription>
                Períodos de alta volatilidade indicam reservas de última hora
              </CardDescription>
            </CardHeader>
            <CardContent>
              <VolatilityHeatmap 
                data={volatilityData} 
                loading={loading}
                period={timePeriod}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cronograma de Campanhas Recomendadas</CardTitle>
              <CardDescription>
                Janelas ótimas para campanhas de marketing baseadas em lead time estimado
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CampaignTimeline 
                data={campaignData} 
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

export default LeadTimeSection