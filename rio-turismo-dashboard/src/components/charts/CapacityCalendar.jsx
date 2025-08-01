import { useState } from 'react'
import { ChevronLeft, ChevronRight, Calendar, AlertTriangle, CheckCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'

const CapacityCalendar = ({ data, loading, period }) => {
  const [selectedMonth, setSelectedMonth] = useState(0) // 0 = mês atual, 1 = próximo, 2 = depois do próximo
  const [selectedDate, setSelectedDate] = useState(null)

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  // Organizar dados por mês
  const organizeDataByMonth = () => {
    const months = []
    const today = new Date()
    
    for (let i = 0; i < 3; i++) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() + i, 1)
      const monthName = monthDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
      const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate()
      
      const monthData = []
      for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), day)
        const dateString = date.toISOString().split('T')[0]
        const dayData = data.find(d => d.date === dateString) || {
          date: dateString,
          intensity: 0,
          flights: 0,
          status: 'low'
        }
        
        monthData.push({
          ...dayData,
          day,
          dayOfWeek: date.getDay(),
          isWeekend: date.getDay() === 0 || date.getDay() === 6,
          isToday: date.toDateString() === today.toDateString()
        })
      }
      
      months.push({
        name: monthName,
        data: monthData,
        stats: calculateMonthStats(monthData)
      })
    }
    
    return months
  }

  const calculateMonthStats = (monthData) => {
    const safeMonthData = Array.isArray(monthData) ? monthData : []
    const totalFlights = safeMonthData.reduce((sum, day) => sum + (day.flights || 0), 0)
    const avgIntensity = safeMonthData.length > 0 ? safeMonthData.reduce((sum, day) => sum + (day.intensity || 0), 0) / safeMonthData.length : 0
    const criticalDays = safeMonthData.filter(day => day.status === 'high').length
    const peakDay = safeMonthData.length > 0 ? safeMonthData.reduce((max, day) => (day.intensity || 0) > (max.intensity || 0) ? day : max, safeMonthData[0]) : null
    
    return {
      totalFlights,
      avgIntensity: Math.round(avgIntensity),
      criticalDays,
      peakDay
    }
  }

  const getIntensityColor = (intensity, isSelected = false) => {
    if (isSelected) return '#1e40af' // Azul escuro quando selecionado
    if (intensity === 0) return '#f3f4f6' // Cinza claro
    if (intensity < 30) return '#dbeafe' // Azul muito claro
    if (intensity < 50) return '#93c5fd' // Azul claro
    if (intensity < 70) return '#3b82f6' // Azul médio
    if (intensity < 90) return '#1d4ed8' // Azul escuro
    return '#1e3a8a' // Azul muito escuro
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'high': return <AlertTriangle className="w-3 h-3 text-red-600" />
      case 'medium': return <Calendar className="w-3 h-3 text-yellow-600" />
      default: return <CheckCircle className="w-3 h-3 text-green-600" />
    }
  }

  const months = organizeDataByMonth()
  const currentMonth = months[selectedMonth]

  return (
    <div className="w-full space-y-6">
      {/* Controles de navegação */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedMonth(Math.max(0, selectedMonth - 1))}
            disabled={selectedMonth === 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          <h3 className="text-lg font-semibold text-gray-900 capitalize">
            {currentMonth.name}
          </h3>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSelectedMonth(Math.min(2, selectedMonth + 1))}
            disabled={selectedMonth === 2}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        {/* Legenda */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-gray-200 rounded"></div>
            <span>Sem dados</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-200 rounded"></div>
            <span>Baixa</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span>Média</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-800 rounded"></div>
            <span>Alta</span>
          </div>
        </div>
      </div>

      {/* Estatísticas do mês */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {currentMonth.stats.totalFlights.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total de voos</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {currentMonth.stats.avgIntensity}%
          </div>
          <div className="text-sm text-gray-600">Intensidade média</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-red-600">
            {currentMonth.stats.criticalDays}
          </div>
          <div className="text-sm text-gray-600">Dias críticos</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">
            {currentMonth.stats.peakDay.day}
          </div>
          <div className="text-sm text-gray-600">Dia de pico</div>
        </div>
      </div>

      {/* Calendário */}
      <div className="bg-white border rounded-lg p-6">
        {/* Cabeçalho dos dias da semana */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
            <div key={day} className="text-center text-sm font-medium text-gray-600 p-2">
              {day}
            </div>
          ))}
        </div>

        {/* Grid do calendário */}
        <div className="grid grid-cols-7 gap-2">
          {/* Espaços vazios para o início do mês */}
          {Array.from({ length: currentMonth.data[0].dayOfWeek }, (_, i) => (
            <div key={`empty-${i}`} className="h-12"></div>
          ))}

          {/* Dias do mês */}
          {currentMonth.data.map((dayData) => {
            const isSelected = selectedDate === dayData.date
            const backgroundColor = getIntensityColor(dayData.intensity, isSelected)

            return (
              <div
                key={dayData.date}
                className={`
                  relative h-12 rounded cursor-pointer transition-all duration-200 hover:shadow-md
                  ${isSelected ? 'ring-2 ring-blue-500' : ''}
                  ${dayData.isToday ? 'ring-2 ring-orange-500' : ''}
                  ${dayData.isWeekend ? 'opacity-90' : ''}
                `}
                style={{ backgroundColor }}
                onClick={() => setSelectedDate(isSelected ? null : dayData.date)}
                title={`${dayData.day} - Intensidade: ${dayData.intensity}% - Voos: ${dayData.flights}`}
              >
                {/* Número do dia */}
                <span className={`
                  absolute top-1 left-2 text-sm font-medium
                  ${dayData.intensity > 50 ? 'text-white' : 'text-gray-700'}
                `}>
                  {dayData.day}
                </span>

                {/* Ícone de status */}
                <div className="absolute top-1 right-1">
                  {getStatusIcon(dayData.status)}
                </div>

                {/* Indicador de voos */}
                {dayData.flights > 0 && (
                  <div className={`
                    absolute bottom-1 left-1 text-xs
                    ${dayData.intensity > 50 ? 'text-white' : 'text-gray-600'}
                  `}>
                    {dayData.flights}
                  </div>
                )}

                {/* Marcador para hoje */}
                {dayData.isToday && (
                  <div className="absolute bottom-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Detalhes do dia selecionado */}
      {selectedDate && (
        <div className="bg-white border rounded-lg p-6 shadow-lg">
          {(() => {
            const dayData = currentMonth.data.find(d => d.date === selectedDate)
            if (!dayData) return null

            const date = new Date(selectedDate)
            const dayName = date.toLocaleDateString('pt-BR', { 
              weekday: 'long', 
              day: 'numeric', 
              month: 'long' 
            })

            return (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 capitalize">
                    {dayName}
                  </h3>
                  <Badge 
                    variant={dayData.status === 'high' ? 'destructive' : 
                           dayData.status === 'medium' ? 'default' : 'secondary'}
                  >
                    {dayData.status === 'high' ? 'Crítico' :
                     dayData.status === 'medium' ? 'Atenção' : 'Normal'}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-blue-600">
                      {dayData.intensity}%
                    </div>
                    <div className="text-sm text-gray-600">Intensidade</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-green-600">
                      {dayData.flights}
                    </div>
                    <div className="text-sm text-gray-600">Voos programados</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-purple-600">
                      {Math.round(dayData.flights * 180)} {/* Estimativa de passageiros */}
                    </div>
                    <div className="text-sm text-gray-600">Passageiros estimados</div>
                  </div>
                </div>

                {/* Recomendações baseadas no status */}
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">💡 Recomendações</h4>
                  <p className="text-sm text-gray-700">
                    {dayData.status === 'high' 
                      ? 'Dia de alta demanda. Reforçar equipes de atendimento e monitorar capacidade aeroportuária.'
                      : dayData.status === 'medium'
                      ? 'Demanda moderada. Manter monitoramento regular e preparar para possíveis ajustes.'
                      : 'Baixa demanda. Oportunidade para manutenção de equipamentos e treinamento de equipes.'
                    }
                  </p>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Alertas e insights */}
      <div className="bg-yellow-50 p-6 rounded-lg">
        <h4 className="font-medium text-yellow-900 mb-4">⚠️ Alertas de Capacidade</h4>
        <div className="space-y-2">
          {currentMonth.data
            .filter(day => day.status === 'high')
            .slice(0, 5)
            .map(day => (
              <div key={day.date} className="flex items-center justify-between p-2 bg-white rounded">
                <span className="text-sm">
                  Dia {day.day}: {day.intensity}% de intensidade
                </span>
                <Badge variant="destructive" size="sm">
                  {day.flights} voos
                </Badge>
              </div>
            ))
          }
          {currentMonth.data.filter(day => day.status === 'high').length === 0 && (
            <p className="text-sm text-yellow-800">
              ✅ Nenhum alerta crítico para este mês. Capacidade dentro dos limites normais.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default CapacityCalendar