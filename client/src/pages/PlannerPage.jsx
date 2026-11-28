import { useState } from 'react'
import { generateRoutine } from '../services/api'
import { useAQI } from '../context/AQIContext'
import { useLanguage } from '../context/LanguageContext'
import { RefreshCw, Sun, Coffee, Sunset, Moon, AlertTriangle } from 'lucide-react'

const PERIOD_ICONS = { morning: <Sun size={18} />, afternoon: <Coffee size={18} />, evening: <Sunset size={18} />, night: <Moon size={18} /> }
const PERIOD_LABELS = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night' }
const TYPE_BADGE = { indoor: 'badge-teal', outdoor: 'badge-green', transport: 'badge-blue', ventilation: 'badge-purple', nutrition: 'badge-orange', other: 'badge-yellow' }

export default function PlannerPage() {
  const { aqiData, city } = useAQI()
  const { t } = useLanguage()
  const [routine, setRoutine] = useState(null)
  const [summary, setSummary] = useState('')
  const [keyAdvice, setKeyAdvice] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await generateRoutine(new Date().toISOString())
      const { routine: r, summary: s, keyAdvice: ka } = res.data.data
      setRoutine(r)
      setSummary(s)
      setKeyAdvice(ka || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate routine. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-content">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
              {t.planner?.title || 'Daily Routine Planner'}
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginTop: 4 }}>
              {t.planner?.subtitle || 'AI-generated daily routine adapted to current AQI'} ({aqiData?.aqi ?? '—'}) in {city}.
            </p>
          </div>
          <button onClick={handleGenerate} className="btn btn-primary" disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} />
            {loading ? 'Generating...' : routine ? (t.planner?.regenerateBtn || 'Regenerate Routine') : (t.planner?.generateBtn || 'Generate My Routine')}
          </button>
        </div>

        {error && (
          <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-6)' }}>
            <AlertTriangle size={15} /> {error}
          </div>
        )}

        {!routine && !loading && (
          <div className="state-box">
            <Sun size={48} color="var(--color-teal)" />
            <h3>No routine yet</h3>
            <p>Click "Generate My Routine" to get a personalized day plan based on today's air quality and your profile.</p>
          </div>
        )}

        {loading && (
          <div className="state-box">
            <div className="spinner" />
            <p>Generating your personalized routine...</p>
          </div>
        )}

        {routine && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            {summary && (
              <div className="card" style={{ background: 'var(--color-teal-50)', borderColor: 'var(--color-teal-light)' }}>
                <strong>Today's Guidance: </strong>{summary}
              </div>
            )}

            {keyAdvice.length > 0 && (
              <div className="card">
                <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-3)' }}>Key Advice for Today</h3>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {keyAdvice.map((a, i) => (
                    <li key={i} style={{ display: 'flex', gap: 8, fontSize: 'var(--text-sm)' }}>
                      <span style={{ color: 'var(--color-teal)' }}>✓</span> {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid-2">
              {['morning', 'afternoon', 'evening', 'night'].map(period => (
                <div key={period} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', color: 'var(--color-teal)' }}>
                    {PERIOD_ICONS[period]}
                    <h3 style={{ fontWeight: 600, color: 'var(--color-text-primary)' }}>{PERIOD_LABELS[period]}</h3>
                  </div>
                  {(routine[period] || []).length === 0 ? (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>No activities planned.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                      {(routine[period] || []).map((act, i) => (
                        <div key={i} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', minWidth: 40, paddingTop: 2 }}>{act.time}</span>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
                              <strong style={{ fontSize: 'var(--text-sm)' }}>{act.label}</strong>
                              <span className={`badge ${TYPE_BADGE[act.type] || 'badge-blue'}`}>{act.type}</span>
                            </div>
                            {act.recommendation && <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 2 }}>{act.recommendation}</p>}
                            {act.reason && <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 2, fontStyle: 'italic' }}>{act.reason}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', textAlign: 'center' }}>
              Generated for AQI {routine.aqiAtGeneration} in {routine.city} · {new Date(routine.date).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>
    </main>
  )
}
