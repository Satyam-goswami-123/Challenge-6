import { useState, useEffect } from 'react'
import { getIndoorGuide } from '../services/api'
import { useLanguage } from '../context/LanguageContext'
import { Home, Wind, AlertTriangle, RefreshCw } from 'lucide-react'

export default function IndoorGuidePage() {
  const { t } = useLanguage()
  const [guide, setGuide] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchGuide = async () => {
    setLoading(true); setError('')
    try {
      const res = await getIndoorGuide()
      setGuide(res.data.data.guide)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load guide. Please log in and set up your profile.')
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchGuide() }, [])

  return (
    <main className="page-content">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
              {t.indoor?.title || 'Indoor Air Quality Guide'}
            </h1>
            <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginTop: 4 }}>
              {t.indoor?.subtitle || 'Personalized recommendations to protect air quality inside your home.'}
            </p>
          </div>
          <button onClick={fetchGuide} className="btn btn-outline" disabled={loading}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> {t.dashboard?.refresh || 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-6)' }}>
            <AlertTriangle size={15} /> {error}
          </div>
        )}

        {loading && <div className="state-box"><div className="spinner" /></div>}

        {!guide && !loading && !error && (
          <div className="state-box">
            <Home size={48} color="var(--color-teal)" />
            <h3>Loading indoor guide...</h3>
          </div>
        )}

        {guide && (
          <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
            {/* Summary */}
            {guide.summary && (
              <div className="card" style={{ background: 'var(--color-teal-50)', borderColor: 'var(--color-teal-light)' }}>
                <strong>Summary: </strong>{guide.summary}
              </div>
            )}

            {/* Ventilation */}
            {guide.ventilationGuidance && (
              <Section title={t.indoor?.ventilation || 'Ventilation Guidance'} icon={<Wind size={18} />}>
                <p style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-3)' }}>{guide.ventilationGuidance.advice}</p>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px',
                  borderRadius: 999, fontWeight: 600, fontSize: 'var(--text-sm)',
                  background: guide.ventilationGuidance.openWindows ? '#dcfce7' : '#fee2e2',
                  color: guide.ventilationGuidance.openWindows ? '#15803d' : '#b91c1c',
                }}>
                  {guide.ventilationGuidance.openWindows ? '✓ Open windows recommended' : '✗ Keep windows closed'}
                </div>
                {guide.ventilationGuidance.reason && (
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 'var(--space-3)', fontStyle: 'italic' }}>
                    {guide.ventilationGuidance.reason}
                  </p>
                )}
              </Section>
            )}

            {/* Air purifier */}
            {guide.purifierGuidance && (
              <Section title={t.indoor?.purifier || 'Air Purifier Guidance'}>
                <p style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>
                  <strong>Type: </strong>{guide.purifierGuidance.type}
                </p>
                {guide.purifierGuidance.placement && (
                  <p style={{ fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>
                    <strong>Placement: </strong>{guide.purifierGuidance.placement}
                  </p>
                )}
                {guide.purifierGuidance.budgetOption && (
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                    <strong>Budget option: </strong>{guide.purifierGuidance.budgetOption}
                  </p>
                )}
              </Section>
            )}

            <div className="grid-2">
              {guide.dustReduction?.length > 0 && (
                <Section title={t.indoor?.dust || 'Dust Reduction'}>
                  <TipList tips={guide.dustReduction} />
                </Section>
              )}
              {guide.kitchenPractices?.length > 0 && (
                <Section title={t.indoor?.kitchen || 'Kitchen Practices'}>
                  <TipList tips={guide.kitchenPractices} />
                </Section>
              )}
              {guide.combustionAvoidance?.length > 0 && (
                <Section title={t.indoor?.combustion || 'Avoid Indoor Combustion'}>
                  <TipList tips={guide.combustionAvoidance} />
                </Section>
              )}
              {guide.budgetFriendlyTips?.length > 0 && (
                <Section title={`💰 ${t.indoor?.budget || 'Budget-Friendly Tips'}`}>
                  <TipList tips={guide.budgetFriendlyTips} />
                </Section>
              )}
            </div>

            <div className="card" style={{ background: 'var(--color-surface-2)', border: 'none', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
              Note: Indoor plants are not recommended as a primary air purification method — scientific evidence does not support meaningful PM2.5 reduction at room scale. HEPA air purifiers are the evidence-based solution.
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

function Section({ title, icon, children }) {
  return (
    <div className="card">
      <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-4)', color: 'var(--color-teal)' }}>
        {icon} {title}
      </h3>
      {children}
    </div>
  )
}

function TipList({ tips }) {
  return (
    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {tips.map((tip, i) => (
        <li key={i} style={{ display: 'flex', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
          <span style={{ color: 'var(--color-teal)', flexShrink: 0 }}>•</span> {tip}
        </li>
      ))}
    </ul>
  )
}
