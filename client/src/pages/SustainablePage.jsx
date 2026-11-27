import { useAQI } from '../context/AQIContext'
import { getAQICategory } from '../utils/aqiUtils'
import { Link } from 'react-router-dom'
import { Car, Bus, Train, Bike, Footprints, Package, Briefcase, ChevronRight } from 'lucide-react'

const alternatives = [
  {
    from: 'Private car',
    icon: <Car size={20} />,
    alternatives: [
      { label: 'Public Bus', icon: <Bus size={18} />, desc: 'Reduces per-person CO₂ by ~58% vs driving alone.', condition: 'always' },
      { label: 'Metro / Rail', icon: <Train size={18} />, desc: 'Reduces per-person CO₂ by ~80% vs driving alone.', condition: 'always' },
      { label: 'Carpooling', icon: <Car size={18} />, desc: 'Sharing a car with 2 people halves per-person emissions.', condition: 'always' },
    ],
  },
  {
    from: 'Short vehicle trips',
    icon: <Car size={20} />,
    alternatives: [
      { label: 'Walking', icon: <Footprints size={18} />, desc: 'Zero emissions. Only when AQI is Good or Moderate.', condition: 'low_aqi' },
      { label: 'Cycling', icon: <Bike size={18} />, desc: 'Zero emissions. Use an N95 mask when AQI is elevated.', condition: 'moderate_aqi' },
    ],
  },
  {
    from: 'Individual deliveries',
    icon: <Package size={20} />,
    alternatives: [
      { label: 'Combined deliveries', icon: <Package size={18} />, desc: 'Batch your orders to reduce delivery vehicle trips.', condition: 'always' },
      { label: 'Local store pickup', icon: <Package size={18} />, desc: 'Collecting from a local store avoids a dedicated delivery.', condition: 'always' },
    ],
  },
  {
    from: 'Commuting daily',
    icon: <Briefcase size={20} />,
    alternatives: [
      { label: 'Work from Home', icon: <Briefcase size={18} />, desc: 'Eliminating commute days saves 15–30 km/day of car emissions.', condition: 'always' },
    ],
  },
]

export default function SustainablePage() {
  const { aqiData } = useAQI()
  const category = getAQICategory(aqiData?.aqi)
  const aqiNum = aqiData?.aqi || 0

  return (
    <main className="page-content">
      <div className="container">
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
          Sustainable Alternatives
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-8)' }}>
          Practical swaps that reduce pollution and your emissions. Each action has a real environmental benefit.
          {aqiData && <> Current AQI: <strong style={{ color: 'var(--color-teal)' }}>{aqiData.aqi}</strong> ({category?.label}).</>}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {alternatives.map((group, i) => (
            <div key={i} className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-5)' }}>
                <div style={{ width: 40, height: 40, background: '#fee2e2', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
                  {group.icon}
                </div>
                <div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>Instead of</span>
                  <div style={{ fontWeight: 600, fontSize: 'var(--text-base)', color: '#ef4444' }}>{group.from}</div>
                </div>
                <ChevronRight size={20} color="var(--color-text-muted)" style={{ margin: '0 4px' }} aria-hidden="true" />
                <span style={{ fontWeight: 600, fontSize: 'var(--text-sm)', color: 'var(--color-teal)' }}>Try these:</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)' }}>
                {group.alternatives.map((alt, j) => {
                  const unavailable = alt.condition === 'low_aqi' && aqiNum > 100
                  const cautious    = alt.condition === 'moderate_aqi' && aqiNum > 150
                  return (
                    <div key={j} style={{
                      border: `1.5px solid ${unavailable ? 'var(--color-border)' : 'var(--color-teal)'}`,
                      borderRadius: 'var(--radius-sm)',
                      padding: 'var(--space-4)',
                      opacity: unavailable ? 0.5 : 1,
                      background: unavailable ? 'var(--color-surface-2)' : 'var(--color-teal-50)',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 'var(--space-2)', color: unavailable ? 'var(--color-text-muted)' : 'var(--color-teal)' }}>
                        {alt.icon}
                        <strong style={{ fontSize: 'var(--text-sm)' }}>{alt.label}</strong>
                      </div>
                      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>{alt.desc}</p>
                      {unavailable && <p style={{ marginTop: 6, fontSize: 'var(--text-xs)', color: 'var(--color-red)', fontWeight: 500 }}>⚠️ Not recommended at current AQI</p>}
                      {cautious && !unavailable && <p style={{ marginTop: 6, fontSize: 'var(--text-xs)', color: 'var(--color-orange)', fontWeight: 500 }}>⚠️ Wear N95 mask if cycling</p>}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="card" style={{ marginTop: 'var(--space-6)', background: 'var(--color-surface-2)', border: 'none', textAlign: 'center' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Log your sustainable activities to track your personal CO₂ savings.
          </p>
          <Link to="/tracker" className="btn btn-primary" style={{ marginTop: 'var(--space-4)', display: 'inline-flex' }}>
            Go to Impact Tracker
          </Link>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-5)', textAlign: 'center' }}>
          CO₂ savings are estimates based on average emission factors. Individual actions do not directly reduce city-wide AQI.
        </p>
      </div>
    </main>
  )
}
