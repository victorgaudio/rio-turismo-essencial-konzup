import { useState } from 'react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import PerformanceBadge from '../common/PerformanceBadge.jsx'

const SunburstChart = ({ data, loading, period }) => {
  const [selectedSegment, setSelectedSegment] = useState(null)
  const [hoveredSegment, setHoveredSegment] = useState(null)

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-600"></div>
      </div>
    )
  }

  // Cores para diferentes tipos de permanência
  const stayColors = {
    'short': '#ef4444',      // Vermelho
    'medium': '#f97316',     // Laranja
    'long': '#22c55e',       // Verde
    'very_long': '#3b82f6'   // Azul
  }

  const countryColors = {
    'Brasil': '#1e40af',
    'Argentina': '#06b6d4',
    'Chile': '#8b5cf6',
    'Estados Unidos': '#22c55e',
    'França': '#f59e0b'
  }

  // Preparar dados para o gráfico
  const outerData = data.children.map(country => ({
    name: country.name,
    value: country.value,
    fill: countryColors[country.name] || '#6b7280'
  }))

  const innerData = []
  data.children.forEach(country => {
    country.children.forEach(airport => {
      innerData.push({
        name: airport.name,
        value: airport.value,
        country: country.name,
        stay: airport.stay,
        fill: stayColors[airport.stay] || '#6b7280'
      })
    })
  })

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border">
          <p className="font-medium text-gray-900 mb-2">{data.name}</p>
          <div className="space-y-1">
            <p className="text-blue-600">
              Turistas: {data.value?.toLocaleString()}
            </p>
            {data.country && (
              <p className="text-gray-600 text-sm">
                País: {data.country}
              </p>
            )}
            {data.stay && (
              <p className="text-gray-600 text-sm">
                Permanência: {
                  data.stay === 'short' ? 'Curta (2-4 dias)' :
                  data.stay === 'medium' ? 'Média (5-7 dias)' :
                  data.stay === 'long' ? 'Longa (8-12 dias)' :
                  'Muito longa (13+ dias)'
                }
              </p>
            )}
            <p className="text-purple-600 text-sm">
              Participação: {((data.value / data.children?.reduce((sum, child) => sum + child.value, 0) || data.value) * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      )
    }
    return null
  }

  // Calcular estatísticas
  const safeChildren = Array.isArray(data?.children) ? data.children : []
  const totalTourists = safeChildren.reduce((sum, country) => sum + (country.value || 0), 0)
  const topCountry = safeChildren.length > 0 ? safeChildren.reduce((max, country) => 
    (country.value || 0) > (max.value || 0) ? country : max, safeChildren[0]) : null
  
  const stayDistribution = safeChildren.reduce((acc, country) => {
    const safeAirports = Array.isArray(country?.children) ? country.children : []
    safeAirports.forEach(airport => {
      if (!acc[airport.stay]) acc[airport.stay] = 0
      acc[airport.stay] += airport.value || 0
    })
    return acc
  }, {})

  const dominantStay = Object.entries(stayDistribution)
    .reduce((max, [stay, value]) => value > max.value ? { stay, value } : max, { stay: '', value: 0 })

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {totalTourists.toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total de turistas</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {data.children.length}
          </div>
          <div className="text-sm text-gray-600">Países de origem</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">
            {topCountry.name}
          </div>
          <div className="text-sm text-gray-600">Principal origem</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {dominantStay.stay === 'medium' ? '5-7' :
             dominantStay.stay === 'long' ? '8-12' :
             dominantStay.stay === 'short' ? '2-4' : '13+'} dias
          </div>
          <div className="text-sm text-gray-600">Permanência dominante</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sunburst Chart */}
        <div className="bg-white rounded-lg p-6 border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Hierarquia: País → Aeroporto → Permanência
          </h3>
          
          <div className="relative">
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                {/* Anel externo - Países */}
                <Pie
                  data={outerData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={160}
                  innerRadius={100}
                  fill="#8884d8"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {outerData.map((entry, index) => (
                    <Cell 
                      key={`outer-cell-${index}`} 
                      fill={entry.fill}
                      stroke="white"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>

                {/* Anel interno - Aeroportos/Permanência */}
                <Pie
                  data={innerData}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  innerRadius={40}
                  fill="#82ca9d"
                >
                  {innerData.map((entry, index) => (
                    <Cell 
                      key={`inner-cell-${index}`} 
                      fill={entry.fill}
                      stroke="white"
                      strokeWidth={1}
                      opacity={0.8}
                    />
                  ))}
                </Pie>

                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Centro com informações */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">RIO</div>
                <div className="text-sm text-gray-600">Centro</div>
              </div>
            </div>
          </div>

          {/* Legenda de permanência */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span>Curta (2-4 dias)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span>Média (5-7 dias)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span>Longa (8-12 dias)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span>Muito longa (13+ dias)</span>
            </div>
          </div>
        </div>

        {/* Detalhamento por país */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">
            Detalhamento por País
          </h3>

          {data.children
            .sort((a, b) => b.value - a.value)
            .map((country, index) => (
              <div key={index} className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{country.name}</h4>
                  <div className="text-sm text-gray-600">
                    {country.value.toLocaleString()} turistas
                  </div>
                </div>

                <div className="space-y-2">
                  {country.children
                    .sort((a, b) => b.value - a.value)
                    .map((airport, airportIndex) => (
                      <div key={airportIndex} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: stayColors[airport.stay] }}
                          />
                          <span className="text-sm font-medium">
                            {airport.name.split(' - ')[0]}
                          </span>
                          <span className="text-xs text-gray-600">
                            {airport.name.split(' - ')[1]}
                          </span>
                        </div>
                        <div className="text-sm text-gray-700">
                          {((airport.value / country.value) * 100).toFixed(1)}%
                        </div>
                      </div>
                    ))
                  }
                </div>

                {/* Resumo do país */}
                <div className="mt-3 pt-3 border-t">
                  <div className="text-xs text-gray-600">
                    <strong>Participação total:</strong> {((country.value / totalTourists) * 100).toFixed(1)}% | 
                    <strong> Aeroportos:</strong> {country.children.length} | 
                    <strong> Permanência média:</strong> {
                      (() => {
                        const stayTypes = country.children.map(a => a.stay)
                        const mostCommon = stayTypes.reduce((acc, stay) => {
                          acc[stay] = (acc[stay] || 0) + 1
                          return acc
                        }, {})
                        const dominant = Object.entries(mostCommon).reduce((max, [stay, count]) => 
                          count > max.count ? { stay, count } : max, { stay: '', count: 0 })
                        
                        return dominant.stay === 'short' ? '2-4 dias' :
                               dominant.stay === 'medium' ? '5-7 dias' :
                               dominant.stay === 'long' ? '8-12 dias' : '13+ dias'
                      })()
                    }
                  </div>
                </div>
              </div>
            ))
          }
        </div>
      </div>

      {/* Insights estratégicos */}
      <div className="bg-yellow-50 p-6 rounded-lg">
        <h4 className="font-medium text-yellow-900 mb-4">🧠 Insights por Origem</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🇧🇷 Mercado Doméstico</h5>
            <p className="text-sm text-gray-700">
              Predomina estadias curtas (2-4 dias) vindas de GRU e CNF. 
              Ideal para campanhas de fim de semana prolongado e pacotes executivos.
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🌎 Mercado Internacional</h5>
            <p className="text-sm text-gray-700">
              Argentina e Chile mostram preferência por estadias médias a longas (5-12 dias).
              Oportunidade para pacotes de experiência completa.
            </p>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Oportunidades</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Expandir ofertas para estadias de 5-7 dias</li>
              <li>• Desenvolver roteiros específicos por origem</li>
              <li>• Campanhas segmentadas por padrão de permanência</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SunburstChart