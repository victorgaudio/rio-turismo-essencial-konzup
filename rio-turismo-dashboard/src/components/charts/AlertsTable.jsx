import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { 
  AlertTriangle, 
  TrendingUp, 
  Info, 
  ExternalLink,
  Clock,
  MapPin
} from 'lucide-react'

const AlertsTable = ({ data, loading }) => {
  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map(i => (
          <div key={i} className="animate-pulse border rounded-lg p-4">
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  const getAlertIcon = (type) => {
    switch (type) {
      case 'warning': return AlertTriangle
      case 'opportunity': return TrendingUp
      case 'info': return Info
      default: return Info
    }
  }

  const getAlertColor = (priority) => {
    switch (priority) {
      case 'critical': return 'border-red-500 bg-red-50'
      case 'high': return 'border-orange-500 bg-orange-50'
      case 'medium': return 'border-blue-500 bg-blue-50'
      case 'low': return 'border-gray-500 bg-gray-50'
      default: return 'border-gray-300 bg-white'
    }
  }

  const getPriorityBadge = (priority) => {
    const configs = {
      critical: { color: 'destructive', label: '🔴 CRÍTICO' },
      high: { color: 'destructive', label: '🟠 ALTO' },
      medium: { color: 'default', label: '🟡 MÉDIO' },
      low: { color: 'secondary', label: '🟢 BAIXO' }
    }
    
    const config = configs[priority] || configs.low
    
    return (
      <Badge variant={config.color} className="font-medium">
        {config.label}
      </Badge>
    )
  }

  const getTypeEmoji = (type) => {
    switch (type) {
      case 'warning': return '⚠️'
      case 'opportunity': return '📈'
      case 'info': return 'ℹ️'
      default: return '📊'
    }
  }

  const AlertCard = ({ alert, index }) => {
    const Icon = getAlertIcon(alert.type)
    const colorClass = getAlertColor(alert.priority)

    return (
      <div className={`border-l-4 ${colorClass} rounded-lg p-6 hover:shadow-md transition-shadow`}>
        <div className="flex items-start gap-4">
          {/* Ícone e prioridade */}
          <div className="flex flex-col items-center gap-2">
            <div className={`p-2 rounded-full ${
              alert.priority === 'critical' ? 'bg-red-100' :
              alert.priority === 'high' ? 'bg-orange-100' :
              alert.priority === 'medium' ? 'bg-blue-100' : 'bg-gray-100'
            }`}>
              <Icon className={`w-5 h-5 ${
                alert.priority === 'critical' ? 'text-red-600' :
                alert.priority === 'high' ? 'text-orange-600' :
                alert.priority === 'medium' ? 'text-blue-600' : 'text-gray-600'
              }`} />
            </div>
            {getPriorityBadge(alert.priority)}
          </div>

          {/* Conteúdo principal */}
          <div className="flex-1 space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <span>{getTypeEmoji(alert.type)}</span>
                  {alert.message}
                </h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {alert.airport}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Detectado há 2h
                  </span>
                </div>
              </div>
            </div>

            {/* Impacto */}
            <div className="bg-white/70 p-3 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-1">📊 Impacto Estimado</h4>
              <p className="text-sm text-gray-700">{alert.impact}</p>
            </div>

            {/* Ação recomendada */}
            <div className="bg-white/70 p-3 rounded-lg">
              <h4 className="font-medium text-gray-800 mb-1">🎯 Ação Recomendada</h4>
              <p className="text-sm text-gray-700 mb-3">{alert.action}</p>
              
              <div className="flex gap-2">
                <Button size="sm" className="text-xs">
                  Implementar Ação
                  <ExternalLink className="w-3 h-3 ml-1" />
                </Button>
                <Button variant="outline" size="sm" className="text-xs">
                  Ver Detalhes
                </Button>
                <Button variant="ghost" size="sm" className="text-xs">
                  Dispensar
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Ordenar alertas por prioridade
  const sortedAlerts = [...data].sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })

  return (
    <div className="space-y-6">
      {/* Estatísticas dos alertas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-red-600">
            {data.filter(d => d.priority === 'critical').length}
          </div>
          <div className="text-sm text-red-800">Alertas críticos</div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-orange-600">
            {data.filter(d => d.type === 'opportunity').length}
          </div>
          <div className="text-sm text-orange-800">Oportunidades</div>
        </div>
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-blue-600">
            {data.filter(d => d.type === 'warning').length}
          </div>
          <div className="text-sm text-blue-800">Avisos</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-2xl font-bold text-green-600">
            85%
          </div>
          <div className="text-sm text-green-800">Taxa de resolução</div>
        </div>
      </div>

      {/* Lista de alertas */}
      <div className="space-y-4">
        {sortedAlerts.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Info className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">Nenhum alerta ativo</h3>
            <p>Todas as métricas estão dentro dos parâmetros normais.</p>
          </div>
        ) : (
          sortedAlerts.map((alert, index) => (
            <AlertCard key={index} alert={alert} index={index} />
          ))
        )}
      </div>

      {/* Rodapé com informações */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h4 className="font-medium text-blue-900 mb-2">💡 Como interpretar os alertas</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800">
          <div>
            <strong>🔴 Crítico:</strong> Requer ação imediata para evitar impactos significativos
          </div>
          <div>
            <strong>🟠 Alto:</strong> Ação necessária nas próximas 24-48 horas
          </div>
          <div>
            <strong>🟡 Médio:</strong> Monitorar e planejar ações preventivas
          </div>
          <div>
            <strong>📈 Oportunidade:</strong> Potencial de melhoria ou expansão
          </div>
        </div>
      </div>
    </div>
  )
}

export default AlertsTable