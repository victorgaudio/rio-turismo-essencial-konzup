import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts'

const LeadTimeDistribution = ({ data, loading, period }) => {
  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
      </div>
    )
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium text-gray-900 mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-blue-600">
              Volume: {data.volume?.toLocaleString()} reservas
            </p>
            <p className="text-purple-600">
              Percentual: {data.percentage}%
            </p>
            <p className="text-green-600 text-sm">
              Padrão: {data.pattern}
            </p>
            <p className="text-gray-600 text-xs">
              {data.description}
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  // Calcular estatísticas
  const safeData = Array.isArray(data) ? data : []
  const totalVolume = safeData.reduce((sum, item) => sum + (item.volume || 0), 0)
  const avgLeadTime = safeData.length > 0 && totalVolume > 0 ? safeData.reduce((sum, item, index) => {
    const avgDays = {
      0: 3.5,   // 0-7 dias
      1: 14.5,  // 8-21 dias
      2: 41,    // 22-60 dias
      3: 90.5,  // 61-120 dias
      4: 150    // 120+ dias
    }
    return sum + ((avgDays[index] || 30) * (item.volume || 0))
  }, 0) / totalVolume : 0

  const lastMinute = safeData.slice(0, 2).reduce((sum, item) => sum + (item.percentage || 0), 0)
  const planned = safeData.slice(2).reduce((sum, item) => sum + (item.percentage || 0), 0)

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-orange-600">
            {totalVolume.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total analisado</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {avgLeadTime.toFixed(0)}
          </div>
          <div className="text-sm text-gray-600">Dias médios estimados</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-red-600">
            {lastMinute.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600">Última hora (0-21 dias)</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {planned.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600">Planejado (22+ dias)</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Histograma de distribuição */}
        <div className="bg-white rounded-lg p-6 border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Distribuição de Lead Time Estimado
          </h3>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="range" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) => `${value}%`}
                />

                <Bar 
                  dataKey="percentage" 
                  fill="#f97316"
                  radius={[4, 4, 0, 0]}
                  stroke="#ea580c"
                  strokeWidth={1}
                />
                
                <Tooltip content={<CustomTooltip />} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico de pizza - Padrões */}
        <div className="bg-white rounded-lg p-6 border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Padrões de Comportamento
          </h3>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="percentage"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  label={({ pattern, percentage }) => `${pattern}: ${percentage}%`}
                  labelLine={false}
                >
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      stroke="white"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legenda personalizada */}
          <div className="mt-4 space-y-2">
            {data.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div 
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: item.color }}
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {item.pattern}
                  </div>
                  <div className="text-xs text-gray-600">
                    {item.range} - {item.percentage}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Análise detalhada por faixa */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {data.map((item, index) => (
          <div key={index} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="text-center mb-3">
              <div 
                className="w-full h-3 rounded-full mb-2"
                style={{ backgroundColor: item.color }}
              />
              <h3 className="font-medium text-gray-900">{item.range}</h3>
              <p className="text-xs text-gray-600 mt-1">{item.pattern}</p>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Volume:</span>
                <span className="font-medium">{item.volume.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Percentual:</span>
                <span className="font-medium">{item.percentage}%</span>
              </div>
            </div>

            <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
              <p className="text-gray-700">{item.description}</p>
            </div>

            {/* Recomendação de campanha */}
            <div className="mt-2 p-2 rounded text-xs" style={{ backgroundColor: `${item.color}15` }}>
              {index === 0 && '🚨 Campanhas contínuas, promoções flash'}
              {index === 1 && '⚡ Campanhas dinâmicas, eventos específicos'}
              {index === 2 && '🎯 Janela ideal para campanhas gerais'}
              {index === 3 && '📅 Campanhas de longo prazo, eventos grandes'}
              {index === 4 && '🌟 Campanhas estratégicas, grupos especiais'}
            </div>
          </div>
        ))}
      </div>

      {/* Insights por segmento */}
      <div className="bg-orange-50 p-6 rounded-lg">
        <h4 className="font-medium text-orange-900 mb-4">🧠 Insights de Lead Time</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🚨 Reservas de Última Hora ({lastMinute.toFixed(1)}%)</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Alta volatilidade de demanda</li>
              <li>• Decisões impulsivas</li>
              <li>• Necessita campanhas contínuas</li>
              <li>• Oportunidade para promoções flash</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">📅 Reservas Planejadas ({planned.toFixed(1)}%)</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Comportamento previsível</li>
              <li>• Planejamento cuidadoso</li>
              <li>• Responde bem a campanhas antecipadas</li>
              <li>• Foco em eventos especiais</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Estratégias Recomendadas</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Campanhas segmentadas por lead time</li>
              <li>• Promoções progressivas (early bird)</li>
              <li>• Alertas de última hora</li>
              <li>• Pacotes flexíveis para cada perfil</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Comparação temporal */}
      {period === 'comparison' && (
        <div className="bg-blue-50 p-6 rounded-lg">
          <h4 className="font-medium text-blue-900 mb-4">📊 Evolução do Lead Time (2024 vs 2023)</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h5 className="font-medium text-gray-800 mb-2">📈 Mudanças Observadas</h5>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• ↗️ Aumento de 15% em reservas de última hora</li>
                <li>• ↘️ Redução de 8% em reservas muito antecipadas</li>
                <li>• ↗️ Crescimento do planejamento médio (22-60 dias)</li>
                <li>• 📱 Influência de plataformas digitais</li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium text-gray-800 mb-2">🎯 Implicações Estratégicas</h5>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• Fortalecer campanhas de curto prazo</li>
                <li>• Flexibilizar políticas de cancelamento</li>
                <li>• Investir em remarketing dinâmico</li>
                <li>• Automatizar promoções de última hora</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default LeadTimeDistribution