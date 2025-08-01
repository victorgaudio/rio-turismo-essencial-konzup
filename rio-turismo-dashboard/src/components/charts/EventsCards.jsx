import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import PerformanceBadge from '../common/PerformanceBadge.jsx'
import { CalendarDays, Users, TrendingUp } from 'lucide-react'

const EventsCards = ({ events, loading, period }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-20 bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const EventCard = ({ event }) => (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:shadow-lg hover:scale-105`}>
      {/* Background gradiente */}
      <div className={`absolute inset-0 bg-gradient-to-br ${event.color} opacity-10`}></div>
      
      <CardHeader className="relative">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{event.icon}</span>
            <div>
              <div className="font-bold text-gray-900">{event.name}</div>
              <div className="text-sm text-gray-600">{event.period}</div>
            </div>
          </div>
          <PerformanceBadge value={event.growth} size="sm" />
        </CardTitle>
      </CardHeader>

      <CardContent className="relative space-y-4">
        {/* Métricas principais */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-white/50 rounded-lg">
            <div className="text-lg font-bold text-blue-600">
              {event.arrivals.toLocaleString()}
            </div>
            <div className="text-xs text-gray-600 flex items-center justify-center gap-1">
              <Users className="w-3 h-3" />
              Total de chegadas
            </div>
          </div>
          
          <div className="text-center p-3 bg-white/50 rounded-lg">
            <div className="text-lg font-bold text-green-600">
              {event.peak.toLocaleString()}
            </div>
            <div className="text-xs text-gray-600 flex items-center justify-center gap-1">
              <TrendingUp className="w-3 h-3" />
              Pico diário
            </div>
          </div>
        </div>

        {/* Comparação com ano anterior */}
        {period === 'comparison' && (
          <div className="bg-white/70 rounded-lg p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">vs. 2023:</span>
              <div className="flex items-center gap-2">
                <span className={`font-medium ${event.growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {event.growth > 0 ? '+' : ''}{event.growth}%
                </span>
                <span className="text-gray-500">
                  ({event.growth > 0 ? '+' : ''}{(event.arrivals * event.growth / 100).toLocaleString()} chegadas)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Insights específicos do evento */}
        <div className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
          {getEventInsight(event)}
        </div>
      </CardContent>
    </Card>
  )

  const getEventInsight = (event) => {
    const insights = {
      'Carnaval 2024': '💡 Crescimento concentrado nos fins de semana. Recomenda-se expandir capacidade hoteleira.',
      'Réveillon 2024': '💡 Antecedência média de compra: 45 dias. Ideal para campanhas de Outubro.',
      'Rock in Rio': '💡 Público internacional representa 35% das chegadas. Foco em campanhas globais.'
    }
    return insights[event.name] || '💡 Evento estratégico para o turismo carioca.'
  }

  return (
    <>
      {events.map((event, index) => (
        <EventCard key={index} event={event} />
      ))}
    </>
  )
}

export default EventsCards