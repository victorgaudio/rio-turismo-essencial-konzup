import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ReferenceLine
} from 'recharts'
import PerformanceBadge from '../common/PerformanceBadge.jsx'

const CapacityBarChart = ({ data, loading, period }) => {
  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  const airports = ['GRU', 'CNF', 'SCL', 'EZE', 'REC', 'SSA']
  const airportColors = {
    GRU: '#3b82f6',
    CNF: '#22c55e', 
    SCL: '#f59e0b',
    EZE: '#8b5cf6',
    REC: '#ef4444',
    SSA: '#06b6d4'
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            {payload.map((entry, index) => (
              <p key={index} style={{ color: entry.color }}>
                {entry.dataKey}: {entry.value?.toLocaleString()} assentos
              </p>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t">
            <p className="text-sm text-gray-600">
              Total: {payload.reduce((sum, entry) => sum + (entry.value || 0), 0).toLocaleString()}
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  // Calcular totais por mês para linha de tendência
  const dataWithTotals = data.map(item => ({
    ...item,
    total: airports.reduce((sum, airport) => sum + (item[airport] || 0), 0)
  }))

  // Calcular estatísticas
  const totalCapacity = dataWithTotals.reduce((sum, item) => sum + item.total, 0)
  const avgMonthly = Math.round(totalCapacity / dataWithTotals.length)
  const maxMonth = Math.max(...dataWithTotals.map(d => d.total))
  const minMonth = Math.min(...dataWithTotals.map(d => d.total))

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {totalCapacity.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total anual</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {avgMonthly.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Média mensal</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {maxMonth.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Pico (alta temporada)</div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-orange-600">
            {((maxMonth - minMonth) / avgMonthly * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600">Variação sazonal</div>
        </div>
      </div>

      {/* Gráfico principal */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dataWithTotals} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="month" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
            />

            {/* Barras empilhadas por aeroporto */}
            {airports.map((airport, index) => (
              <Bar 
                key={airport}
                dataKey={airport} 
                stackId="capacity"
                fill={airportColors[airport]}
                radius={index === airports.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}

            {/* Linha de referência da média */}
            <ReferenceLine 
              y={avgMonthly} 
              stroke="#94a3b8" 
              strokeDasharray="5 5"
            />
            
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              wrapperStyle={{ paddingTop: '20px' }}
              content={(props) => (
                <div className="flex flex-wrap justify-center gap-4 mt-4">
                  {airports.map(airport => (
                    <div key={airport} className="flex items-center gap-2">
                      <div 
                        className="w-4 h-4 rounded"
                        style={{ backgroundColor: airportColors[airport] }}
                      />
                      <span className="text-sm font-medium">{airport}</span>
                    </div>
                  ))}
                </div>
              )}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Análise por aeroporto */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {airports.map(airport => {
          const airportData = data.map(d => d[airport] || 0)
          const total = airportData.reduce((sum, val) => sum + val, 0)
          const growth = ((airportData[airportData.length - 1] - airportData[0]) / airportData[0] * 100)

          return (
            <div key={airport} className="bg-white border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-medium text-gray-900">{airport}</h3>
                <PerformanceBadge value={growth} size="sm" />
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total anual:</span>
                  <span className="font-medium">{total.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Participação:</span>
                  <span className="font-medium">{(total / totalCapacity * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pico mensal:</span>
                  <span className="font-medium">{Math.max(...airportData).toLocaleString()}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Insights e recomendações */}
      {period === 'comparison' && (
        <div className="bg-green-50 p-6 rounded-lg">
          <h4 className="font-medium text-green-900 mb-4">💡 Insights de Capacidade</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-gray-800 mb-2">🚀 Oportunidades de Expansão</h5>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• SCL: Crescimento de 25% - expandir frequência</li>
                <li>• EZE: Demanda constante - adicionar voos noturnos</li>
                <li>• REC: Baixa volatilidade - capacidade para eventos</li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-gray-800 mb-2">⚠️ Pontos de Atenção</h5>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• GRU: Saturação em dezembro - revisar slots</li>
                <li>• Sazonalidade de 45% requer planejamento flexível</li>
                <li>• Picos de Carnaval exigem capacidade extra</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CapacityBarChart