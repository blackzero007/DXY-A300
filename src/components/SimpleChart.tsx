interface DataPoint {
  label: string
  value: number
}

interface SimpleChartProps {
  data: DataPoint[]
  type?: 'bar' | 'line'
  color?: string
  maxValue?: number
  height?: number
  showLabels?: boolean
  showValues?: boolean
}

export function SimpleChart({
  data,
  type = 'bar',
  color = '#F8A78F',
  maxValue = 100,
  height = 160,
  showLabels = true,
  showValues = true,
}: SimpleChartProps) {
  const width = 100
  const padding = { top: 16, right: 8, bottom: showLabels ? 28 : 12, left: 8 }
  const chartWidth = width - padding.left - padding.right
  const chartHeight = height - padding.top - padding.bottom

  const maxVal = Math.max(maxValue, ...data.map(d => d.value))
  const barWidth = data.length > 0 ? (chartWidth / data.length) * 0.6 : 0
  const gap = data.length > 0 ? (chartWidth / data.length) * 0.4 : 0

  const getX = (index: number) => padding.left + index * (barWidth + gap) + barWidth / 2
  const getY = (value: number) => padding.top + chartHeight - (value / maxVal) * chartHeight

  const generatePath = () => {
    if (data.length === 0) return ''
    const points = data.map((d, i) => `${getX(i)},${getY(d.value)}`)
    if (type === 'line') {
      return points.join(' ')
    }
    return ''
  }

  const generateAreaPath = () => {
    if (data.length === 0 || type !== 'line') return ''
    const points = data.map((d, i) => `${getX(i)},${getY(d.value)}`)
    const firstX = getX(0)
    const lastX = getX(data.length - 1)
    const bottomY = padding.top + chartHeight
    return `M ${firstX},${bottomY} L ${points.join(' L ')} L ${lastX},${bottomY} Z`
  }

  if (data.length === 0) {
    return (
      <div className="w-full flex items-center justify-center text-gray-400 text-sm" style={{ height }}>
        暂无数据
      </div>
    )
  }

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full"
      style={{ height }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.6" />
          <stop offset="100%" stopColor={color} stopOpacity="0.1" />
        </linearGradient>
      </defs>

      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <line
          key={i}
          x1={padding.left}
          y1={padding.top + chartHeight * ratio}
          x2={width - padding.right}
          y2={padding.top + chartHeight * ratio}
          stroke="#E5E7EB"
          strokeWidth="0.3"
          strokeDasharray="1,1"
        />
      ))}

      {type === 'line' && (
        <>
          <path
            d={generateAreaPath()}
            fill="url(#chartGradient)"
          />
          <path
            d={`M ${generatePath()}`}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {data.map((d, i) => (
            <circle
              key={i}
              cx={getX(i)}
              cy={getY(d.value)}
              r="1.5"
              fill={color}
            />
          ))}
        </>
      )}

      {type === 'bar' && data.map((d, i) => {
        const barX = padding.left + i * (barWidth + gap) + gap / 2
        const barY = getY(d.value)
        const barH = padding.top + chartHeight - barY
        return (
          <g key={i}>
            <rect
              x={barX}
              y={barY}
              width={barWidth}
              height={Math.max(barH, 0.5)}
              fill={color}
              rx="1"
              opacity="0.8"
            />
            {showValues && (
              <text
                x={barX + barWidth / 2}
                y={barY - 3}
                fontSize="3"
                fill="#6B7280"
                textAnchor="middle"
              >
                {d.value}
              </text>
            )}
          </g>
        )
      })}

      {showLabels && data.map((d, i) => (
        <text
          key={`label-${i}`}
          x={getX(i)}
          y={height - 8}
          fontSize="3"
          fill="#9CA3AF"
          textAnchor="middle"
        >
          {d.label}
        </text>
      ))}
    </svg>
  )
}
