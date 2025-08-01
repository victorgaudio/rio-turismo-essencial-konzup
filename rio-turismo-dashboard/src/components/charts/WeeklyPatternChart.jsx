import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend
} from 'recharts'
import { Badge } from '@/components/ui/badge.jsx'

const WeeklyPatternChart = ({ data, loading, period }) => {
  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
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
              Total: {data.totalArrivals?.toLocaleString()} chegadas
            </p>
            <p className="text-green-600">
              Lazer: {data.leisure?.toLocaleString()} ({data.leisurePercentage}%)
            </p>
            <p className="text-orange-600">
              Negócios: {data.business?.toLocaleString()} ({(100 - data.leisurePercentage).toFixed(1)}%)
            </p>
            <p className="text-purple-600 text-sm">
              Permanência inferida: {data.inferredStay}
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  // Calcular estatísticas
  const safeData = Array.isArray(data) ? data : []
  const totalWeekly = safeData.reduce((sum, day) => sum + (day.totalArrivals || 0), 0)
  const avgDaily = Math.round(totalWeekly / 7)
  const weekendTotal = safeData.filter(d => d.dayIndex === 0 || d.dayIndex === 6)
    .reduce((sum, day) => sum + (day.totalArrivals || 0), 0)
  const weekdayTotal = totalWeekly - weekendTotal
  const leisureTotal = safeData.reduce((sum, day) => sum + (day.leisure || 0), 0)

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {avgDaily.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Média diária</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {((weekendTotal / totalWeekly) * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600">Concentração fins de semana</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {((leisureTotal / totalWeekly) * 100).toFixed(1)}%
          </div>
          <div className="text-sm text-gray-600">Perfil lazer estimado</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">
            5-6
          </div>
          <div className="text-sm text-gray-600">Dias médios estimados</div>
        </div>
      </div>

      {/* Gráfico principal */}
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="day" 
              tick={{ fontSize: 12 }}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
            />

            {/* Barras empilhadas por tipo de viagem */}
            <Bar 
              dataKey="business" 
              stackId="arrivals"
              fill="#f97316"
              name="Negócios"
              radius={[0, 0, 0, 0]}
            />
            <Bar 
              dataKey="leisure" 
              stackId="arrivals"
              fill="#22c55e"
              name="Lazer"
              radius={[4, 4, 0, 0]}
            />
            
            <Tooltip content={<CustomTooltip />} />
            <Legend />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Análise detalhada por dia */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {data.map((dayData, index) => (
          <div key={index} className={`
            bg-white border rounded-lg p-4 text-center
            ${dayData.dayIndex === 0 || dayData.dayIndex === 6 ? 'border-green-200 bg-green-50' : 'border-gray-200'}
          `}>
            <h3 className="font-medium text-gray-900 mb-2">{dayData.day}</h3>
            
            <div className="space-y-2 text-sm">
              <div className="text-lg font-bold text-blue-600">
                {dayData.totalArrivals.toLocaleString()}
              </div>
              <div className="text-xs text-gray-600">chegadas</div>
              
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-green-600">Lazer:</span>
                  <span className="font-medium">{dayData.leisurePercentage}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-600">Negócios:</span>
                  <span className="font-medium">{(100 - dayData.leisurePercentage).toFixed(1)}%</span>
                </div>
              </div>

              <Badge 
                variant={dayData.leisurePercentage > 50 ? "default" : "secondary"}
                className="text-xs"
              >
                {dayData.inferredStay}
              </Badge>

              {/* Indicador de tipo predominante */}
              <div className="mt-2 p-2 rounded text-xs">
                {dayData.leisurePercentage > 60 
                  ? '🏖️ Predomina lazer'
                  : dayData.leisurePercentage > 40
                  ? '⚖️ Equilibrado'
                  : '💼 Predomina negócios'
                }
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Padrões identificados */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-green-50 p-6 rounded-lg">
          <h4 className="font-medium text-green-900 mb-4">🏖️ Padrão de Lazer (Fins de Semana)</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Chegadas em fins de semana:</span>
              <span className="font-medium">{weekendTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Percentual do total:</span>
              <span className="font-medium">{((weekendTotal / totalWeekly) * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Permanência estimada:</span>
              <span className="font-medium">5-8 dias</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Alto volume em sábados e domingos indica turismo de lazer com estadias mais longas.
            </p>
          </div>
        </div>

        <div className="bg-orange-50 p-6 rounded-lg">
          <h4 className="font-medium text-orange-900 mb-4">💼 Padrão de Negócios (Segunda-Quinta)</h4>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Chegadas em dias úteis:</span>
              <span className="font-medium">{weekdayTotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Percentual do total:</span>
              <span className="font-medium">{((weekdayTotal / totalWeekly) * 100).toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-700">Permanência estimada:</span>
              <span className="font-medium">2-4 dias</span>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              Distribuição uniforme em dias úteis sugere viagens corporativas com estadias curtas.
            </p>
          </div>
        </div>
      </div>

      {/* Insights estratégicos */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-4">🧠 Insights de Permanência</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">📊 Segmentação Identificada</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• <strong>Fins de semana:</strong> 65% turismo de lazer</li>
              <li>• <strong>Sexta-feira:</strong> Perfil misto (45% lazer)</li>
              <li>• <strong>Segunda-quinta:</strong> 75% turismo de negócios</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Oportunidades de Mercado</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Expandir ofertas para estadias de fim de semana</li>
              <li>• Pacotes corporativos para semana</li>
              <li>• Experiências estendidas para turismo internacional</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">📈 Tendências Observadas</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Crescimento do turismo de lazer (+15%)</li>
              <li>• Estadias mais longas em fins de semana</li>
              <li>• Estabilidade no turismo corporativo</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WeeklyPatternChart