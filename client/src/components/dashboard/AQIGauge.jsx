// Reusable AQI Gauge component
import { getAQICategory } from '../../utils/aqiUtils'

export default function AQIGauge({ aqi, size = 180 }) {
  const category = getAQICategory(aqi)
  const color = category?.hex || '#94a3b8'

  // SVG arc gauge (0–500 mapped to 180°)
  const radius = size / 2 - 20
  const cx = size / 2
  const cy = size / 2 + 10
  const startAngle = -180
  const endAngle = 0
  const clampedAQI = Math.min(Math.max(aqi || 0, 0), 500)
  const fraction = clampedAQI / 500
  const angle = startAngle + fraction * 180

  const polarToXY = (angleDeg, r) => {
    const rad = (angleDeg * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const arcPath = (startDeg, endDeg, r) => {
    const start = polarToXY(startDeg, r)
    const end = polarToXY(endDeg, r)
    const large = endDeg - startDeg > 180 ? 1 : 0
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${large} 1 ${end.x} ${end.y}`
  }

  const needleEnd = polarToXY(angle, radius - 8)

  return (
    <svg
      width={size}
      height={size / 2 + 30}
      role="img"
      aria-label={`AQI gauge showing ${aqi ?? 'no data'} — ${category?.label || 'unknown'}`}
    >
      {/* Background arc */}
      <path d={arcPath(-180, 0, radius)} fill="none" stroke="#e2e8f0" strokeWidth={16} strokeLinecap="round" />

      {/* Colored filled arc */}
      {aqi != null && (
        <path d={arcPath(-180, angle, radius)} fill="none" stroke={color} strokeWidth={16} strokeLinecap="round" />
      )}

      {/* Needle */}
      {aqi != null && (
        <>
          <line x1={cx} y1={cy} x2={needleEnd.x} y2={needleEnd.y} stroke={color} strokeWidth={3} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={5} fill={color} />
        </>
      )}

      {/* AQI number */}
      <text x={cx} y={cy - 20} textAnchor="middle" fontSize={size / 5} fontWeight="700" fill={color}>
        {aqi != null ? Math.round(aqi) : '—'}
      </text>

      {/* Label */}
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize={11} fill="var(--color-text-secondary)">
        {category?.label || 'No Data'}
      </text>

      {/* Scale labels */}
      <text x={cx - radius - 4} y={cy + 16} fontSize={9} fill="var(--color-text-muted)" textAnchor="middle">0</text>
      <text x={cx + radius + 4} y={cy + 16} fontSize={9} fill="var(--color-text-muted)" textAnchor="middle">500</text>
    </svg>
  )
}
