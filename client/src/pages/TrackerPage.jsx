import { useState, useEffect } from 'react'
import { logActivity, getImpact, getCommunityTotal } from '../services/api'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { Leaf, Plus, AlertTriangle } from 'lucide-react'

const ACTIVITY_TYPES = [
  { value: 'car_avoided',       label: 'Avoided Car Trip' },
  { value: 'bus_used',          label: 'Used Public Bus' },
  { value: 'metro_used',        label: 'Used Metro/Rail' },
  { value: 'cycling',           label: 'Cycled Instead' },
  { value: 'walking',           label: 'Walked Instead' },
  { value: 'carpooling',        label: 'Carpooled' },
  { value: 'combined_delivery', label: 'Combined Deliveries' },
  { value: 'wfh',               label: 'Worked From Home' },
  { value: 'other',             label: 'Other' },
]

export default function TrackerPage() {
  const [period, setPeriod] = useState('week')
  const [impact, setImpact] = useState(null)
  const [community, setCommunity] = useState(null)
  const [form, setForm] = useState({ activityType: 'car_avoided', distanceKm: '', note: '' })
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => { loadData() }, [period])

  const loadData = async () => {
    setLoading(true)
    try {
      const [impactRes, communityRes] = await Promise.all([getImpact(period), getCommunityTotal()])
      setImpact(impactRes.data.data)
      setCommunity(communityRes.data.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data.')
    } finally { setLoading(false) }
  }

  const handleLog = async (e) => {
    e.preventDefault()
    setSubmitting(true); setError(''); setSuccess('')
    try {
      const res = await logActivity({ ...form, distanceKm: parseFloat(form.distanceKm) || 0 })
      setSuccess(`Activity logged! Estimated CO₂ saved: ${res.data.data.calculation.co2SavedKg} kg`)
      setForm({ activityType: 'car_avoided', distanceKm: '', note: '' })
      loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log activity.')
    } finally { setSubmitting(false) }
  }

  const chartData = impact?.logs?.slice(0, 14).map(l => ({
    date: new Date(l.date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
    co2: l.co2SavedKg,
  })).reverse() || []

  return (
    <main className="page-content">
      <div className="container">
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
          Environmental Impact Tracker
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-8)' }}>
          Track your sustainable activities and estimated CO₂ savings. All values are estimates clearly labeled.
        </p>

        {/* Period selector */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-6)' }}>
          {['week', 'month', 'year'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={period === p ? 'btn btn-primary' : 'btn btn-ghost'}
              style={{ textTransform: 'capitalize' }}>
              This {p}
            </button>
          ))}
        </div>

        {error && <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-5)' }}><AlertTriangle size={15} /> {error}</div>}
        {success && <div className="demo-notice" style={{ background: '#dcfce7', borderColor: '#22c55e', color: '#15803d', marginBottom: 'var(--space-5)' }}>✓ {success}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
          {/* Log activity form */}
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-5)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Plus size={18} color="var(--color-teal)" /> Log an Activity
            </h3>
            <form onSubmit={handleLog} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <label htmlFor="act-type" style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>Activity</label>
                <select id="act-type" value={form.activityType} onChange={e => setForm(f => ({ ...f, activityType: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)', background: 'var(--color-surface)' }}>
                  {ACTIVITY_TYPES.map(a => <option key={a.value} value={a.value}>{a.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="distance" style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>Distance (km) — if applicable</label>
                <input id="distance" type="number" min="0" max="1000" step="0.1"
                  value={form.distanceKm} onChange={e => setForm(f => ({ ...f, distanceKm: e.target.value }))}
                  placeholder="e.g. 5"
                  style={{ width: '100%', padding: '8px 10px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
                />
              </div>
              <div>
                <label htmlFor="note" style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>Note (optional)</label>
                <input id="note" type="text" maxLength={200}
                  value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  placeholder="e.g. Took bus to work"
                  style={{ width: '100%', padding: '8px 10px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Logging...' : 'Log Activity'}
              </button>
            </form>
          </div>

          {/* Summary */}
          {impact && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div className="card" style={{ background: 'var(--color-teal-50)', borderColor: 'var(--color-teal-light)', textAlign: 'center' }}>
                <Leaf size={32} color="var(--color-teal)" style={{ margin: '0 auto 8px' }} aria-hidden="true" />
                <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-teal)' }}>
                  {impact.summary.totalCO2SavedKg} kg
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>Estimated CO₂ saved this {period}</div>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 4 }}>Estimate — not exact measurement</div>
              </div>
              <div className="grid-2">
                <StatCard label="Activities" value={impact.summary.totalActivities} />
                <StatCard label="Distance (km)" value={impact.summary.totalDistanceKm} />
              </div>
              {community && (
                <div className="card" style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--color-teal)' }}>
                    {community.totalCO2SavedKg} kg
                  </div>
                  <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                    Community total CO₂ saved · {community.totalParticipants} participants
                  </div>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {community.disclaimer}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="card">
            <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-5)' }}>CO₂ Saved Per Activity (kg, estimated)</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => [`${v} kg CO₂ (est.)`, 'Saved']} />
                <Bar dataKey="co2" fill="var(--color-teal)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-3)' }}>
              Disclaimer: {impact?.summary?.disclaimer}
            </p>
          </div>
        )}
      </div>
    </main>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-teal)' }}>{value}</div>
      <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{label}</div>
    </div>
  )
}
