import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts'
import { Badge } from '@/components/ui/badge.jsx'
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react'

const CapacityGauges = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="animate-pulse">
            <div className="w-32 h-32 bg-gray-200 rounded-full mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded mb-2"></div>
            <div className="h-3 bg-gray-200 rounded"></div>
          </div>
        ))}
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return '#ef4444' // Vermelho
      case 'warning': return '#f59e0b'  // Amarelo
      case 'normal': return '#10b981'   // Verde
      default: return '#6b7280'        // Cinza
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return AlertTriangle
      case 'warning': return AlertTriangle
      case 'normal': return CheckCircle
      default: return CheckCircle
    }
  }

  const getStatusLabel = (status) => {
    switch (status) {
      case 'critical': return 'Crítico'
      case 'warning': return 'Atenção'
      case 'normal': return 'Normal'
      default: return 'Indefinido'
    }
  }

  const GaugeChart = ({ airport, capacity, predicted, status, trend }) => {
    const Icon = getStatusIcon(status)
    const statusColor = getStatusColor(status)
    
    // Dados para o gráfico de pizza (gauge)
    const gaugeData = [
      { name: 'Used', value: predicted, fill: statusColor },
      { name: 'Available', value: 100 - predicted, fill: '#e5e7eb' }
    ]

    return (
      <div className="bg-white p-6 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
        {/* Header com aeroporto e status */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg text-gray-900">{airport}</h3>
            <p className="text-sm text-gray-600">Aeroporto de origem</p>
          </div>
          <Badge 
            variant="outline" 
            className={`border-2`}
            style={{ borderColor: statusColor, color: statusColor }}
          >
            <Icon className="w-3 h-3 mr-1" />
            {getStatusLabel(status)}
          </Badge>
        </div>

        {/* Gauge Chart */}
        <div className="relative mb-4">
          <ResponsiveContainer width="100%" height={120}>
            <PieChart>
              <Pie
                data={gaugeData}
                cx="50%"
                cy="50%"
                startAngle={180}
                endAngle={0}
                innerRadius={40}
                outerRadius={60}
                dataKey="value"
              >
                {gaugeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          
          {/* Valor central */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-2xl font-bold" style={{ color: statusColor }}>
              {predicted}%
            </div>
            <div className="text-xs text-gray-600">ocupação</div>
          </div>
        </div>

        {/* Métricas detalhadas */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Capacidade total:</span>
            <span className="font-medium">{capacity}%</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Demanda prevista:</span>
            <span className="font-medium">{predicted}%</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Margem disponível:</span>
            <span className="font-medium">{capacity - predicted}%</span>
          </div>

          {/* Indicador de tendência */}
          <div className="flex justify-between items-center pt-2 border-t">
            <span className="text-sm text-gray-600">Tendência:</span>
            <div className="flex items-center gap-1">
              {trend > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span className={`font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trend > 0 ? '+' : ''}{trend.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Recomendação baseada no status */}
        <div className="mt-4 p-3 rounded-lg text-xs" style={{ backgroundColor: `${statusColor}15` }}>
          {status === 'critical' && (
            <p className="text-red-800">
              ⚠️ <strong>Ação urgente:</strong> Risco de saturação. Considerar redistribuição de voos.
            </p>
          )}
          {status === 'warning' && (
            <p className="text-yellow-800">
              ⚡ <strong>Monitorar:</strong> Capacidade próxima ao limite. Preparar plano de contingência.
            </p>
          )}
          {status === 'normal' && (
            <p className="text-green-800">
              ✅ <strong>Situação favorável:</strong> Capacidade adequada para demanda prevista.
            </p>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resumo geral */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-600">
            {data.filter(d => d.status === 'critical').length}
          </div>
          <div className="text-sm text-red-800">Aeroportos críticos</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {data.filter(d => d.status === 'warning').length}
          </div>
          <div className="text-sm text-yellow-800">Em atenção</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            {data.filter(d => d.status === 'normal').length}
          </div>
          <div className="text-sm text-green-800">Funcionando bem</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {Array.isArray(data) && data.length > 0 ? Math.round(data.reduce((sum, d) => sum + (d.predicted || 0), 0) / data.length) : 0}%
          </div>
          <div className="text-sm text-blue-800">Ocupação média</div>
        </div>
      </div>

      {/* Grid de gauges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((airport, index) => (
          <GaugeChart key={index} {...airport} />
        ))}
      </div>
    </div>
  )
}

export default CapacityGauges