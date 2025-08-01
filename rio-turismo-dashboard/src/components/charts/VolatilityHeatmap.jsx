import { useState } from 'react'
import { Badge } from '@/components/ui/badge.jsx'
import { AlertTriangle, TrendingUp, TrendingDown, Info } from 'lucide-react'

const VolatilityHeatmap = ({ data, loading, period }) => {
  const [selectedCell, setSelectedCell] = useState(null)
  const [hoveredCell, setHoveredCell] = useState(null)

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
  
  // Função para obter cor baseada na volatilidade
  const getVolatilityColor = (volatility, isSelected = false, isHovered = false) => {
    if (isSelected) return '#1e40af' // Azul escuro quando selecionado
    if (isHovered) return '#3b82f6'  // Azul médio quando hover
    
    if (volatility === undefined || volatility === null) return '#f3f4f6' // Cinza claro
    if (volatility < 20) return '#dcfce7' // Verde muito claro
    if (volatility < 35) return '#bbf7d0' // Verde claro
    if (volatility < 50) return '#fef3c7' // Amarelo claro
    if (volatility < 65) return '#fed7aa' // Laranja claro
    if (volatility < 80) return '#fecaca' // Vermelho claro
    return '#fca5a5' // Vermelho
  }

  // Função para obter label da volatilidade
  const getVolatilityLabel = (volatility) => {
    if (volatility < 20) return 'Muito Baixa'
    if (volatility < 35) return 'Baixa'
    if (volatility < 50) return 'Moderada'
    if (volatility < 65) return 'Alta'
    if (volatility < 80) return 'Muito Alta'
    return 'Extrema'
  }

  // Função para obter ícone baseado na volatilidade
  const getVolatilityIcon = (volatility) => {
    if (volatility < 35) return <TrendingDown className="w-4 h-4 text-green-600" />
    if (volatility < 65) return <Info className="w-4 h-4 text-yellow-600" />
    return <AlertTriangle className="w-4 h-4 text-red-600" />
  }

  // Calcular estatísticas
  const calculateStats = () => {
    const allValues = []
    data.forEach(week => {
      airports.forEach(airport => {
        if (week[airport] !== undefined) {
          allValues.push(week[airport])
        }
      })
    })

    const avg = allValues.reduce((sum, val) => sum + val, 0) / allValues.length
    const max = Math.max(...allValues)
    const min = Math.min(...allValues)
    const critical = allValues.filter(v => v >= 65).length
    
    return { avg: avg.toFixed(1), max, min, critical, total: allValues.length }
  }

  const stats = calculateStats()

  // Inferir lead time baseado na volatilidade
  const inferLeadTime = (volatility) => {
    if (volatility >= 65) return 'Muito Curto (0-7 dias)'
    if (volatility >= 50) return 'Curto (7-21 dias)'
    if (volatility >= 35) return 'Médio (21-60 dias)'
    return 'Longo (60+ dias)'
  }

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {stats.avg}%
          </div>
          <div className="text-sm text-gray-600">Volatilidade média</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-red-600">
            {stats.critical}
          </div>
          <div className="text-sm text-gray-600">Períodos críticos</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {stats.max}%
          </div>
          <div className="text-sm text-gray-600">Pico de volatilidade</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {Math.round((stats.critical / stats.total) * 100)}%
          </div>
          <div className="text-sm text-gray-600">% Reservas última hora</div>
        </div>
      </div>

      {/* Legenda */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-600">
          💡 Maior volatilidade = Reservas de última hora (Lead time curto)
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-200 rounded"></div>
            <span>Baixa (Lead time longo)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-300 rounded"></div>
            <span>Moderada</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-300 rounded"></div>
            <span>Alta (Lead time curto)</span>
          </div>
        </div>
      </div>

      {/* Heatmap principal */}
      <div className="bg-white border rounded-lg p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Volatilidade da Demanda por Semana e Aeroporto
          </h3>
          <p className="text-sm text-gray-600 mt-1">
            Clique em uma célula para ver detalhes. Valores altos indicam reservas de última hora.
          </p>
        </div>

        <div className="overflow-x-auto">
          {/* Cabeçalho dos aeroportos */}
          <div className="grid gap-1 mb-2" style={{ gridTemplateColumns: `100px repeat(${airports.length}, 1fr)` }}>
            <div className="text-sm font-medium text-gray-600 p-2"></div>
            {airports.map(airport => (
              <div key={airport} className="text-sm font-medium text-gray-600 p-2 text-center">
                {airport}
              </div>
            ))}
          </div>

          {/* Grid do heatmap */}
          <div className="space-y-1">
            {data.slice(0, 12).map((week, weekIndex) => (
              <div key={weekIndex} className="grid gap-1" style={{ gridTemplateColumns: `100px repeat(${airports.length}, 1fr)` }}>
                {/* Label da semana */}
                <div className="text-sm font-medium text-gray-600 p-2 text-right">
                  {week.week}
                </div>
                
                {/* Células de volatilidade */}
                {airports.map(airport => {
                  const volatility = week[airport]
                  const cellKey = `${weekIndex}-${airport}`
                  const isSelected = selectedCell === cellKey
                  const isHovered = hoveredCell === cellKey
                  const backgroundColor = getVolatilityColor(volatility, isSelected, isHovered)

                  return (
                    <div
                      key={airport}
                      className={`
                        relative h-12 rounded cursor-pointer transition-all duration-200 hover:shadow-md border
                        ${isSelected ? 'ring-2 ring-blue-500 shadow-lg z-10' : 'border-gray-200'}
                      `}
                      style={{ backgroundColor }}
                      onClick={() => setSelectedCell(isSelected ? null : cellKey)}
                      onMouseEnter={() => setHoveredCell(cellKey)}
                      onMouseLeave={() => setHoveredCell(null)}
                      title={`${week.week} - ${airport}: ${volatility}% volatilidade`}
                    >
                      {/* Valor da volatilidade */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-xs font-medium ${volatility > 50 ? 'text-gray-800' : 'text-gray-700'}`}>
                          {volatility}%
                        </span>
                      </div>

                      {/* Ícone de alerta para valores altos */}
                      {volatility >= 65 && (
                        <div className="absolute top-1 right-1">
                          <AlertTriangle className="w-3 h-3 text-red-600" />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detalhes da célula selecionada */}
      {selectedCell && (
        <div className="bg-white border rounded-lg p-6 shadow-lg">
          {(() => {
            const [weekIndex, airport] = selectedCell.split('-')
            const week = data[parseInt(weekIndex)]
            const volatility = week[airport]

            return (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    {week.week} - Aeroporto {airport}
                  </h3>
                  <Badge 
                    variant={volatility >= 65 ? 'destructive' : volatility >= 35 ? 'default' : 'secondary'}
                  >
                    {getVolatilityLabel(volatility)}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-orange-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-orange-600">
                      {volatility}%
                    </div>
                    <div className="text-sm text-gray-600">Volatilidade</div>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-blue-600">
                      {inferLeadTime(volatility).split(' ')[0]}
                    </div>
                    <div className="text-sm text-gray-600">Lead time estimado</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-purple-600">
                      {volatility >= 65 ? 'Alto' : volatility >= 35 ? 'Médio' : 'Baixo'}
                    </div>
                    <div className="text-sm text-gray-600">Risco de saturação</div>
                  </div>
                </div>

                {/* Interpretação e recomendações */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">💡 Interpretação</h4>
                  <p className="text-sm text-gray-700 mb-3">
                    <strong>Lead time inferido:</strong> {inferLeadTime(volatility)}
                  </p>
                  <p className="text-sm text-gray-700">
                    {volatility >= 65 
                      ? 'Alta volatilidade indica muitas reservas de última hora. Recomenda-se campanhas contínuas e promoções flash.'
                      : volatility >= 50
                      ? 'Volatilidade moderada-alta. Boa janela para campanhas de curto prazo e remarketing.'
                      : volatility >= 35
                      ? 'Volatilidade moderada. Período ideal para campanhas tradicionais com 3-4 semanas de antecedência.'
                      : 'Baixa volatilidade indica planejamento antecipado. Foque em campanhas de longo prazo e early bird.'
                    }
                  </p>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Análise por aeroporto */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {airports.map(airport => {
          const airportData = data.map(week => week[airport]).filter(v => v !== undefined)
          const avgVolatility = airportData.reduce((sum, v) => sum + v, 0) / airportData.length
          const maxVolatility = Math.max(...airportData)
          const criticalWeeks = airportData.filter(v => v >= 65).length

          return (
            <div key={airport} className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium text-gray-900">{airport}</h3>
                {getVolatilityIcon(avgVolatility)}
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Volatilidade média:</span>
                  <span className="font-medium">{avgVolatility.toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pico:</span>
                  <span className="font-medium">{maxVolatility}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Semanas críticas:</span>
                  <span className="font-medium">{criticalWeeks}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Lead time típico:</span>
                  <span className="font-medium text-xs">{inferLeadTime(avgVolatility).split(' (')[0]}</span>
                </div>
              </div>

              <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
                <strong>Estratégia recomendada:</strong>
                <br />
                {avgVolatility >= 50 
                  ? 'Campanhas ágeis e promoções de última hora'
                  : 'Campanhas tradicionais com antecedência'
                }
              </div>
            </div>
          )
        })}
      </div>

      {/* Insights estratégicos */}
      <div className="bg-orange-50 p-6 rounded-lg">
        <h4 className="font-medium text-orange-900 mb-4">🧠 Insights de Volatilidade e Lead Time</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">📊 Padrões Identificados</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Volatilidade média: {stats.avg}%</li>
              <li>• {stats.critical} períodos de alta volatilidade</li>
              <li>• Picos sazonais em dezembro e fevereiro</li>
              <li>• Variação significativa entre aeroportos</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Estratégias por Volatilidade</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• <strong>Alta:</strong> Campanhas contínuas, remarketing</li>
              <li>• <strong>Média:</strong> Campanhas tradicionais, eventos</li>
              <li>• <strong>Baixa:</strong> Early bird, planejamento longo</li>
              <li>• <strong>Mista:</strong> Estratégia híbrida</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">⏰ Janelas de Campanha</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Lead time curto: 0-21 dias antes</li>
              <li>• Lead time médio: 21-60 dias antes</li>
              <li>• Lead time longo: 60+ dias antes</li>
              <li>• Ajustar conforme volatilidade observada</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VolatilityHeatmap