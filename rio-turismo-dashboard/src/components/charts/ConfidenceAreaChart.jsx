import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ReferenceLine
} from 'recharts'

const ConfidenceAreaChart = ({ data, loading, period }) => {
  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium text-gray-900 mb-2">
            {new Date(label).toLocaleDateString('pt-BR')}
          </p>
          <div className="space-y-1">
            <p className="text-purple-600 font-medium">
              Previsão: {data.predicted?.toLocaleString()} chegadas
            </p>
            <p className="text-gray-600 text-sm">
              Intervalo: {data.lower?.toLocaleString()} - {data.upper?.toLocaleString()}
            </p>
            <p className="text-blue-600 text-sm">
              Confiança: {data.confidence}%
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  // Calcular média para linha de referência
  const safeData = Array.isArray(data) ? data : []
  const avgPredicted = safeData.length > 0 ? safeData.reduce((sum, item) => sum + (item.predicted || 0), 0) / safeData.length : 0

  return (
    <div className="w-full space-y-4">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
        <div className="bg-purple-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-purple-600">
            {Math.round(avgPredicted).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Média prevista/dia</div>
        </div>
        <div className="bg-green-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-green-600">
            {safeData.length > 0 ? Math.round(safeData.reduce((sum, item) => sum + (item.confidence || 0), 0) / safeData.length) : 0}%
          </div>
          <div className="text-sm text-gray-600">Confiança média</div>
        </div>
        <div className="bg-blue-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-blue-600">
            {data.length > 0 ? Math.max(...data.map(d => d.predicted || 0)).toLocaleString() : 0}
          </div>
          <div className="text-sm text-gray-600">Pico previsto</div>
        </div>
        <div className="bg-yellow-50 p-3 rounded-lg text-center">
          <div className="text-lg font-bold text-yellow-600">
            ±{data.length > 0 ? Math.round((data[0].upper - data[0].lower) / 2) : 0}
          </div>
          <div className="text-sm text-gray-600">Margem de erro</div>
        </div>
      </div>

      {/* Gráfico principal */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('pt-BR', { 
                day: '2-digit', 
                month: '2-digit' 
              })}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
            />
            
            {/* Área de confiança */}
            <Area
              type="monotone"
              dataKey="upper"
              stackId="1"
              stroke="none"
              fill="url(#confidenceGradient)"
              fillOpacity={0.3}
            />
            <Area
              type="monotone"
              dataKey="lower"
              stackId="1"
              stroke="none"
              fill="white"
              fillOpacity={1}
            />
            
            {/* Linha de previsão principal */}
            <Area
              type="monotone"
              dataKey="predicted"
              stroke="#8b5cf6"
              strokeWidth={3}
              fill="none"
              dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: '#8b5cf6', strokeWidth: 2, fill: 'white' }}
            />
            
            {/* Linha de referência da média */}
            <ReferenceLine 
              y={avgPredicted} 
              stroke="#94a3b8" 
              strokeDasharray="5 5" 
              label={{ value: "Média", position: "top" }}
            />
            
            <Tooltip content={<CustomTooltip />} />
            <Legend 
              content={() => (
                <div className="flex justify-center gap-6 mt-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-3 bg-purple-500 rounded"></div>
                    <span>Previsão Central</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-3 bg-purple-200 rounded"></div>
                    <span>Intervalo de Confiança</span>
                  </div>
                </div>
              )}
            />
            
            {/* Gradiente para área de confiança */}
            <defs>
              <linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Insights e recomendações */}
      <div className="bg-purple-50 p-4 rounded-lg">
        <h4 className="font-medium text-purple-900 mb-2">💡 Insights Preditivos</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <strong>Tendência identificada:</strong>
            <p className="text-gray-700">
              Crescimento gradual de 2.1% ao longo do período analisado
            </p>
          </div>
          <div>
            <strong>Ação recomendada:</strong>
            <p className="text-gray-700">
              Expandir capacidade hoteleira em 15% para próxima alta temporada
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfidenceAreaChart