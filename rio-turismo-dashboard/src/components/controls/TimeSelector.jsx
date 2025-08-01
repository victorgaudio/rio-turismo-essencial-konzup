import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent } from '@/components/ui/card.jsx'
import { Calendar, Clock, Filter } from 'lucide-react'

const TimeSelector = ({ 
  onPeriodChange, 
  onYearChange, 
  selectedPeriod = 'current',
  selectedYear = '2024',
  showEventFilter = true,
  showDateRange = false 
}) => {
  const [activeTab, setActiveTab] = useState(selectedPeriod)

  const handlePeriodChange = (period) => {
    setActiveTab(period)
    onPeriodChange?.(period)
  }

  const periodOptions = [
    { id: 'current', label: 'Atual (2024)', icon: Calendar },
    { id: 'previous', label: 'Passado (2023)', icon: Clock },
    { id: 'comparison', label: 'Comparativo', icon: Filter }
  ]

  return (
    <Card className="mb-6 bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          {/* Seletor de Período Principal */}
          <div className="flex gap-2">
            {periodOptions.map((option) => {
              const Icon = option.icon
              return (
                <Button
                  key={option.id}
                  variant={activeTab === option.id ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => handlePeriodChange(option.id)}
                  className={`
                    ${activeTab === option.id 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-50'
                    }
                  `}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {option.label}
                </Button>
              )
            })}
          </div>

          {/* Filtros Adicionais */}
          <div className="flex gap-2 text-sm text-gray-600">
            {showEventFilter && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">Eventos:</span>
                <div className="flex gap-1">
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                    Carnaval
                  </span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                    Réveillon
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Indicador do Período Ativo */}
        {activeTab === 'comparison' && (
          <div className="mt-3 p-2 bg-blue-100 rounded-lg">
            <p className="text-xs text-blue-800">
              📊 Visualizando dados comparativos entre 2024 e 2023
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default TimeSelector