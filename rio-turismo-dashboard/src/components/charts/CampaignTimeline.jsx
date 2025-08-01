import { useState } from 'react'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Calendar, Target, DollarSign, Globe, Users, ChevronRight } from 'lucide-react'

const CampaignTimeline = ({ data, loading, period }) => {
  const [selectedMonth, setSelectedMonth] = useState(null)
  const [expandedCampaign, setExpandedCampaign] = useState(null)

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  // Cores para diferentes tipos de lead time
  const leadTimeColors = {
    'Curto': '#ef4444',
    'Médio': '#f97316',
    'Longo': '#22c55e',
    'Muito Longo': '#3b82f6'
  }

  // Cores para diferentes orçamentos
  const budgetColors = {
    'Muito Alto': '#8b5cf6',
    'Alto': '#3b82f6',
    'Médio': '#06b6d4',
    'Baixo': '#10b981'
  }

  // Ícones para diferentes mercados
  const getMarketIcon = (market) => {
    if (market.includes('Brasil')) return '🇧🇷'
    if (market.includes('Argentina')) return '🇦🇷'
    if (market.includes('Internacional')) return '🌍'
    if (market.includes('Corporativo')) return '💼'
    return '🎯'
  }

  const getBudgetIcon = (budget) => {
    switch (budget) {
      case 'Muito Alto': return '💎'
      case 'Alto': return '💰'
      case 'Médio': return '💵'
      case 'Baixo': return '🪙'
      default: return '💲'
    }
  }

  const getLeadTimeDescription = (leadTime) => {
    switch (leadTime) {
      case 'Muito Longo': return 'Planejamento estratégico (90+ dias)'
      case 'Longo': return 'Antecipação alta (45-90 dias)'
      case 'Médio': return 'Planejamento normal (15-45 dias)'
      case 'Curto': return 'Última hora (0-15 dias)'
      default: return 'Timing personalizado'
    }
  }

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas gerais */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {data.length}
          </div>
          <div className="text-sm text-gray-600">Meses estratégicos</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {Array.isArray(data) ? data.reduce((sum, month) => sum + (Array.isArray(month.campaigns) ? month.campaigns.length : 0), 0) : 0}
          </div>
          <div className="text-sm text-gray-600">Campanhas planejadas</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">
            {[...new Set(data.flatMap(month => month.campaigns.map(c => c.market)))].length}
          </div>
          <div className="text-sm text-gray-600">Mercados alvo</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {[...new Set(data.flatMap(month => month.events))].length}
          </div>
          <div className="text-sm text-gray-600">Eventos cobertos</div>
        </div>
      </div>

      {/* Timeline principal */}
      <div className="bg-white border rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">
          Cronograma Anual de Campanhas
        </h3>

        <div className="space-y-6">
          {data.map((monthData, index) => (
            <div key={index} className="relative">
              {/* Linha conectora (exceto para o último item) */}
              {index < data.length - 1 && (
                <div className="absolute left-6 top-16 w-0.5 h-16 bg-gray-200"></div>
              )}

              {/* Círculo do mês */}
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                  {monthData.month.substring(0, 3)}
                </div>

                <div className="flex-1">
                  {/* Header do mês */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">
                        {monthData.month}
                      </h4>
                      <div className="flex items-center gap-2 mt-1">
                        {monthData.events.map((event, eventIndex) => (
                          <Badge key={eventIndex} variant="outline" className="text-xs">
                            🎉 {event}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSelectedMonth(selectedMonth === index ? null : index)}
                    >
                      <ChevronRight className={`w-4 h-4 transition-transform ${selectedMonth === index ? 'rotate-90' : ''}`} />
                    </Button>
                  </div>

                  {/* Campanhas do mês */}
                  <div className="space-y-3">
                    {monthData.campaigns.map((campaign, campaignIndex) => {
                      const campaignKey = `${index}-${campaignIndex}`
                      const isExpanded = expandedCampaign === campaignKey

                      return (
                        <div
                          key={campaignIndex}
                          className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors cursor-pointer"
                          onClick={() => setExpandedCampaign(isExpanded ? null : campaignKey)}
                        >
                          {/* Header da campanha */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-xl">{getMarketIcon(campaign.market)}</span>
                              <div>
                                <h5 className="font-medium text-gray-900">
                                  {campaign.market}
                                </h5>
                                <p className="text-sm text-gray-600">
                                  {campaign.timing}
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Badge 
                                style={{ 
                                  backgroundColor: `${leadTimeColors[campaign.leadTime]}20`,
                                  color: leadTimeColors[campaign.leadTime],
                                  borderColor: leadTimeColors[campaign.leadTime]
                                }}
                                variant="outline"
                                className="text-xs"
                              >
                                {campaign.leadTime}
                              </Badge>
                              <Badge 
                                style={{ 
                                  backgroundColor: `${budgetColors[campaign.budget]}20`,
                                  color: budgetColors[campaign.budget],
                                  borderColor: budgetColors[campaign.budget]
                                }}
                                variant="outline"
                                className="text-xs"
                              >
                                {getBudgetIcon(campaign.budget)} {campaign.budget}
                              </Badge>
                            </div>
                          </div>

                          {/* Detalhes expandidos */}
                          {isExpanded && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <h6 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                                    <Calendar className="w-4 h-4" />
                                    Cronograma
                                  </h6>
                                  <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• <strong>Timing:</strong> {campaign.timing}</li>
                                    <li>• <strong>Lead time:</strong> {getLeadTimeDescription(campaign.leadTime)}</li>
                                    <li>• <strong>Duração estimada:</strong> 2-4 semanas</li>
                                  </ul>
                                </div>
                                
                                <div>
                                  <h6 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                                    <Target className="w-4 h-4" />
                                    Estratégia
                                  </h6>
                                  <ul className="text-sm text-gray-700 space-y-1">
                                    <li>• <strong>Orçamento:</strong> {campaign.budget}</li>
                                    <li>• <strong>Foco:</strong> {campaign.focus || 'Conversão e awareness'}</li>
                                    <li>• <strong>Canais:</strong> Digital + Mídia tradicional</li>
                                  </ul>
                                </div>
                              </div>

                              {/* Métricas esperadas */}
                              <div className="mt-4 p-3 bg-white rounded border">
                                <h6 className="font-medium text-gray-800 mb-2 flex items-center gap-2">
                                  <DollarSign className="w-4 h-4" />
                                  Métricas Esperadas
                                </h6>
                                <div className="grid grid-cols-3 gap-4 text-sm">
                                  <div className="text-center">
                                    <div className="font-medium text-blue-600">
                                      {campaign.leadTime === 'Muito Longo' ? '25%' :
                                       campaign.leadTime === 'Longo' ? '18%' :
                                       campaign.leadTime === 'Médio' ? '12%' : '8%'}
                                    </div>
                                    <div className="text-gray-600">Conversão</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-green-600">
                                      {campaign.budget === 'Muito Alto' ? '500K' :
                                       campaign.budget === 'Alto' ? '250K' :
                                       campaign.budget === 'Médio' ? '150K' : '75K'}
                                    </div>
                                    <div className="text-gray-600">Alcance</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-medium text-purple-600">
                                      R$ {campaign.budget === 'Muito Alto' ? '2.5M' :
                                           campaign.budget === 'Alto' ? '1.2M' :
                                           campaign.budget === 'Médio' ? '650K' : '320K'}
                                    </div>
                                    <div className="text-gray-600">ROI estimado</div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Resumo por tipo de lead time */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(leadTimeColors).map(([leadTime, color]) => {
          const campaigns = data.flatMap(month => month.campaigns).filter(c => c.leadTime === leadTime)
          
          return (
            <div key={leadTime} className="bg-white border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <div 
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <h3 className="font-medium text-gray-900">{leadTime}</h3>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Campanhas:</span>
                  <span className="font-medium">{campaigns.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Mercados:</span>
                  <span className="font-medium">{[...new Set(campaigns.map(c => c.market))].length}</span>
                </div>
                <div className="text-xs text-gray-600 mt-2">
                  {getLeadTimeDescription(leadTime)}
                </div>
              </div>

              {/* Lista de mercados */}
              <div className="mt-3 space-y-1">
                {[...new Set(campaigns.map(c => c.market))].slice(0, 3).map((market, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                    <span>{getMarketIcon(market)}</span>
                    <span>{market}</span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      {/* Insights e recomendações */}
      <div className="bg-orange-50 p-6 rounded-lg">
        <h4 className="font-medium text-orange-900 mb-4">🧠 Insights do Cronograma</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">⏰ Distribuição Temporal</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• <strong>Q1:</strong> Foco pós-Réveillon e preparação Carnaval</li>
              <li>• <strong>Q2:</strong> Consolidação e eventos corporativos</li>
              <li>• <strong>Q3:</strong> Alta temporada e eventos culturais</li>
              <li>• <strong>Q4:</strong> Preparação Réveillon (lead time longo)</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Estratégia por Mercado</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• <strong>Brasil:</strong> Campanhas ágeis, lead time curto</li>
              <li>• <strong>Argentina:</strong> Planejamento médio, sazonalidade</li>
              <li>• <strong>Internacional:</strong> Lead time longo, high budget</li>
              <li>• <strong>Corporativo:</strong> Timing específico, B2B focus</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">💡 Oportunidades</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Automatizar campanhas de lead time curto</li>
              <li>• Expandir mercados internacionais</li>
              <li>• Segmentar melhor campanhas corporativas</li>
              <li>• Otimizar budget allocation por período</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Call to action */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-lg text-center">
        <h4 className="font-semibold text-gray-900 mb-2">
          🚀 Próximos Passos
        </h4>
        <p className="text-gray-700 mb-4">
          Use este cronograma para alinhar suas campanhas com os padrões de lead time identificados
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="sm" className="text-xs">
            📊 Exportar Cronograma
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            📅 Sincronizar Calendário
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            🎯 Configurar Alertas
          </Button>
        </div>
      </div>
    </div>
  )
}

export default CampaignTimeline