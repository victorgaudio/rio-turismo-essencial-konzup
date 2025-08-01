import { Badge } from '@/components/ui/badge.jsx'
import { TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react'

const PerformanceBadge = ({ value, showIcon = true, size = 'sm' }) => {
  if (value === null || value === undefined) {
    return null
  }

  const numValue = parseFloat(value)
  
  // Determinar tipo baseado no valor
  const getType = () => {
    if (numValue > 15) return 'strong-growth'
    if (numValue > 5) return 'growth'
    if (numValue > -5) return 'stable'
    if (numValue > -15) return 'decline'
    return 'strong-decline'
  }

  const type = getType()

  // Configuração por tipo
  const configs = {
    'strong-growth': {
      icon: TrendingUp,
      emoji: '📈',
      className: 'bg-green-100 text-green-800 border-green-200',
      label: 'Crescimento Forte'
    },
    'growth': {
      icon: TrendingUp,
      emoji: '📊',
      className: 'bg-blue-100 text-blue-800 border-blue-200',
      label: 'Crescimento Moderado'
    },
    'stable': {
      icon: Minus,
      emoji: '➡️',
      className: 'bg-gray-100 text-gray-800 border-gray-200',
      label: 'Estável'
    },
    'decline': {
      icon: TrendingDown,
      emoji: '📉',
      className: 'bg-orange-100 text-orange-800 border-orange-200',
      label: 'Declínio Moderado'
    },
    'strong-decline': {
      icon: AlertTriangle,
      emoji: '⚠️',
      className: 'bg-red-100 text-red-800 border-red-200',
      label: 'Declínio Forte'
    }
  }

  const config = configs[type]
  const Icon = config.icon

  return (
    <Badge 
      variant="outline" 
      className={`${config.className} border ${size === 'sm' ? 'text-xs' : 'text-sm'}`}
    >
      {showIcon && (
        <>
          <span className="mr-1">{config.emoji}</span>
          <Icon className={`${size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} mr-1`} />
        </>
      )}
      {numValue > 0 ? '+' : ''}{numValue.toFixed(1)}%
    </Badge>
  )
}

export default PerformanceBadge