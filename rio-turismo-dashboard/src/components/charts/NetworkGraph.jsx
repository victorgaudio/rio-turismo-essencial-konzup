import { useState } from 'react'
import PerformanceBadge from '../common/PerformanceBadge.jsx'
import { Badge } from '@/components/ui/badge.jsx'

const NetworkGraph = ({ data, loading, period }) => {
  const [selectedNode, setSelectedNode] = useState(null)
  const [hoveredNode, setHoveredNode] = useState(null)

  if (loading) {
    return (
      <div className="h-80 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    )
  }

  const { center, nodes } = data

  // Função para obter cor baseada no crescimento
  const getGrowthColor = (growth) => {
    if (growth > 20) return '#22c55e' // Verde
    if (growth > 10) return '#3b82f6' // Azul
    if (growth > 0) return '#eab308'  // Amarelo
    if (growth > -10) return '#f97316' // Laranja
    return '#ef4444' // Vermelho
  }

  // Função para calcular espessura da conexão
  const getConnectionWidth = (volume) => {
    const maxVolume = Math.max(...nodes.map(n => n.volume))
    return 2 + (volume / maxVolume) * 8
  }

  // Função para obter o tamanho do nó
  const getNodeSize = (node) => {
    if (hoveredNode === node.id) return node.size * 1.2
    if (selectedNode === node.id) return node.size * 1.1
    return node.size
  }

  return (
    <div className="w-full space-y-6">
      {/* Estatísticas da rede */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-blue-600">
            {nodes.length}
          </div>
          <div className="text-sm text-gray-600">Aeroportos conectados</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-green-600">
            {nodes.reduce((sum, node) => sum + node.volume, 0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-600">Total de chegadas</div>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-yellow-600">
            {Math.round(nodes.reduce((sum, node) => sum + node.growth, 0) / nodes.length * 10) / 10}%
          </div>
          <div className="text-sm text-gray-600">Crescimento médio</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg text-center">
          <div className="text-xl font-bold text-purple-600">
            {nodes.filter(n => n.growth > 10).length}
          </div>
          <div className="text-sm text-gray-600">Rotas em crescimento</div>
        </div>
      </div>

      {/* Grafo principal */}
      <div className="relative bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-8" style={{ height: '500px' }}>
        <svg width="100%" height="100%" viewBox="0 0 500 500" className="overflow-visible">
          {/* Definições para gradientes e filtros */}
          <defs>
            <filter id="drop-shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3"/>
            </filter>
            <linearGradient id="centerGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e40af" />
              <stop offset="100%" stopColor="#3b82f6" />
            </linearGradient>
          </defs>

          {/* Conexões (linhas) */}
          {nodes.map((node, index) => {
            const connectionWidth = getConnectionWidth(node.volume)
            const color = getGrowthColor(node.growth)
            const isHighlighted = selectedNode === node.id || hoveredNode === node.id

            return (
              <g key={`connection-${index}`}>
                {/* Linha de conexão */}
                <line
                  x1={center.x}
                  y1={center.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={color}
                  strokeWidth={isHighlighted ? connectionWidth * 1.5 : connectionWidth}
                  strokeOpacity={isHighlighted ? 0.8 : 0.6}
                  className="transition-all duration-300"
                />

                {/* Animação de fluxo */}
                {isHighlighted && (
                  <circle r="3" fill={color} opacity="0.8">
                    <animateMotion
                      dur="2s"
                      repeatCount="indefinite"
                      path={`M${center.x},${center.y} L${node.x},${node.y}`}
                    />
                  </circle>
                )}
              </g>
            )
          })}

          {/* Nó central (Rio de Janeiro) */}
          <g>
            <circle
              cx={center.x}
              cy={center.y}
              r={center.size / 2}
              fill="url(#centerGradient)"
              filter="url(#drop-shadow)"
              className="cursor-pointer transition-all duration-300"
            />
            <text
              x={center.x}
              y={center.y + 5}
              textAnchor="middle"
              className="text-white font-bold text-sm"
              style={{ fontSize: '12px' }}
            >
              RIO
            </text>
          </g>

          {/* Nós dos aeroportos */}
          {nodes.map((node, index) => {
            const nodeSize = getNodeSize(node)
            const color = getGrowthColor(node.growth)
            const isHighlighted = selectedNode === node.id || hoveredNode === node.id

            return (
              <g key={`node-${index}`}>
                {/* Círculo do nó */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={nodeSize / 2}
                  fill={color}
                  stroke="white"
                  strokeWidth="3"
                  filter="url(#drop-shadow)"
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredNode(node.id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onClick={() => setSelectedNode(selectedNode === node.id ? null : node.id)}
                  opacity={isHighlighted ? 1 : 0.8}
                />

                {/* Label do aeroporto */}
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  className="text-white font-bold text-xs pointer-events-none"
                  style={{ fontSize: '10px' }}
                >
                  {node.id}
                </text>

                {/* Nome da cidade (aparece no hover) */}
                {hoveredNode === node.id && (
                  <g>
                    <rect
                      x={node.x - 30}
                      y={node.y - nodeSize/2 - 25}
                      width="60"
                      height="20"
                      fill="rgba(0,0,0,0.8)"
                      rx="10"
                    />
                    <text
                      x={node.x}
                      y={node.y - nodeSize/2 - 10}
                      textAnchor="middle"
                      className="text-white text-xs font-medium"
                      style={{ fontSize: '10px' }}
                    >
                      {node.name}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>

        {/* Legenda */}
        <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
          <h4 className="font-medium text-gray-800 mb-2 text-sm">Legenda</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Crescimento alto (&gt;20%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span>Crescimento médio (10-20%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <span>Crescimento baixo (0-10%)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Declínio (&lt;0%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalhes do nó selecionado */}
      {selectedNode && (
        <div className="bg-white border rounded-lg p-6 shadow-lg">
          {(() => {
            const node = nodes.find(n => n.id === selectedNode)
            if (!node) return null

            return (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900">
                    {node.name} ({node.id})
                  </h3>
                  <PerformanceBadge value={node.growth} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-blue-600">
                      {node.volume.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Chegadas anuais</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-green-600">
                      {Math.round(node.volume / 365).toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">Chegadas diárias</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg text-center">
                    <div className="text-xl font-bold text-purple-600">
                      {(node.volume / nodes.reduce((sum, n) => sum + n.volume, 0) * 100).toFixed(1)}%
                    </div>
                    <div className="text-sm text-gray-600">Participação</div>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-800 mb-2">💡 Insights da Rota</h4>
                  <p className="text-sm text-gray-700">
                    {node.growth > 15 
                      ? `Rota em forte expansão. Considerar aumentar frequência de voos e capacidade.`
                      : node.growth > 5
                      ? `Crescimento saudável. Manter monitoramento e avaliar oportunidades sazonais.`
                      : `Crescimento moderado. Analisar fatores limitantes e potencial de estímulo.`
                    }
                  </p>
                </div>
              </div>
            )
          })()}
        </div>
      )}

      {/* Resumo da rede */}
      <div className="bg-green-50 p-6 rounded-lg">
        <h4 className="font-medium text-green-900 mb-4">🌐 Análise da Rede Aérea</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-800 mb-2">🎯 Rotas Estratégicas</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              {nodes
                .filter(n => n.growth > 10)
                .sort((a, b) => b.growth - a.growth)
                .slice(0, 3)
                .map(node => (
                  <li key={node.id}>
                    • <strong>{node.id}</strong>: +{node.growth}% ({node.volume.toLocaleString()} passageiros)
                  </li>
                ))
              }
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-gray-800 mb-2">📊 Oportunidades</h5>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• Diversificação: 6 aeroportos ativos</li>
              <li>• Crescimento médio da rede: {Math.round(nodes.reduce((sum, n) => sum + n.growth, 0) / nodes.length * 10) / 10}%</li>
              <li>• Potencial para expansão em rotas secundárias</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NetworkGraph