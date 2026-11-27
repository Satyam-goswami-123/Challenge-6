// Pollutant reading card
import { POLLUTANT_LABELS, POLLUTANT_UNITS, getAQICategory } from '../../utils/aqiUtils'

export default function PollutantCard({ pollutants = {} }) {
  const entries = Object.entries(pollutants).filter(([, v]) => v != null)

  if (entries.length === 0) {
    return (
      <div className="card" style={{ color: 'var(--color-text-muted)', textAlign: 'center' }}>
        <p>Pollutant data unavailable.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h3 style={{ marginBottom: 'var(--space-4)', fontSize: 'var(--text-base)', fontWeight: 600 }}>
        Pollutant Readings
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-3)' }}>
        {entries.map(([key, value]) => (
          <div key={key} style={{
            background: 'var(--color-surface-2)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-3)',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
          }}>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 500 }}>
              {POLLUTANT_LABELS[key] || key.toUpperCase()}
            </span>
            <span style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--color-text-primary)' }}>
              {value.toFixed(1)}
            </span>
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              {POLLUTANT_UNITS[key] || ''}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
