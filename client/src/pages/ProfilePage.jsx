import { useState, useEffect } from 'react'
import { getProfile, updateProfile } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { User, Save, AlertTriangle } from 'lucide-react'

const TRANSPORT_OPTIONS = [
  { value: 'car', label: 'Car' },
  { value: 'bus', label: 'Public Bus' },
  { value: 'metro', label: 'Metro' },
  { value: 'bicycle', label: 'Bicycle' },
  { value: 'walking', label: 'Walking' },
  { value: 'motorcycle', label: 'Motorcycle' },
  { value: 'auto', label: 'Auto-rickshaw' },
  { value: 'carpooling', label: 'Carpooling' },
]

export default function ProfilePage() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    city: '', familySize: 1, numberOfChildren: 0,
    transportationPreferences: [],
    outdoorActivityHabits: { morningWalk: false, eveningWalk: false, jogging: false, cycling: false, outdoorSports: false },
    indoorEquipment: { airPurifier: false, airPurifierType: '', acUnit: false, ventilationFan: false },
    healthConditions: { asthma: false, heartCondition: false, elderlyMember: false },
    language: 'en',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    getProfile()
      .then(res => {
        const p = res.data.data.profile
        if (p) setForm(prev => ({ ...prev, ...p }))
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const toggleTransport = (val) => {
    setForm(f => ({
      ...f,
      transportationPreferences: f.transportationPreferences.includes(val)
        ? f.transportationPreferences.filter(v => v !== val)
        : [...f.transportationPreferences, val],
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true); setError(''); setSuccess('')
    try {
      await updateProfile(form)
      setSuccess('Profile saved successfully!')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="state-box"><div className="spinner" /></div>

  return (
    <main className="page-content">
      <div className="container" style={{ maxWidth: 700 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-8)' }}>
          <User size={28} color="var(--color-teal)" aria-hidden="true" />
          <div>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>Family Profile</h1>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
              Your profile personalizes AI recommendations for your family.
            </p>
          </div>
        </div>

        {error && <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-5)' }}><AlertTriangle size={15} /> {error}</div>}
        {success && <div className="demo-notice" style={{ background: '#dcfce7', borderColor: '#22c55e', color: '#15803d', marginBottom: 'var(--space-5)' }}>✓ {success}</div>}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* Basic info */}
          <div className="card">
            <h2 style={{ fontWeight: 600, marginBottom: 'var(--space-5)' }}>Basic Information</h2>
            <div className="grid-2">
              <Field label="Your City" required>
                <input type="text" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                  placeholder="e.g. Delhi" required style={inputStyle} />
              </Field>
              <Field label="Family Size">
                <input type="number" min={1} max={20} value={form.familySize} onChange={e => setForm(f => ({ ...f, familySize: +e.target.value }))} style={inputStyle} />
              </Field>
              <Field label="Number of Children">
                <input type="number" min={0} max={15} value={form.numberOfChildren} onChange={e => setForm(f => ({ ...f, numberOfChildren: +e.target.value }))} style={inputStyle} />
              </Field>
              <Field label="Language">
                <select value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))} style={inputStyle}>
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                </select>
              </Field>
            </div>
          </div>

          {/* Transport */}
          <div className="card">
            <h2 style={{ fontWeight: 600, marginBottom: 'var(--space-5)' }}>Transportation Preferences</h2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {TRANSPORT_OPTIONS.map(t => (
                <button key={t.value} type="button" onClick={() => toggleTransport(t.value)}
                  style={{
                    padding: '7px 14px', borderRadius: 999, fontSize: 'var(--text-sm)', fontWeight: 500,
                    border: '1.5px solid', cursor: 'pointer', transition: 'var(--transition)',
                    borderColor: form.transportationPreferences.includes(t.value) ? 'var(--color-teal)' : 'var(--color-border)',
                    background: form.transportationPreferences.includes(t.value) ? 'var(--color-teal-50)' : 'transparent',
                    color: form.transportationPreferences.includes(t.value) ? 'var(--color-teal)' : 'var(--color-text-secondary)',
                  }}
                  aria-pressed={form.transportationPreferences.includes(t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Health conditions */}
          <div className="card">
            <h2 style={{ fontWeight: 600, marginBottom: 'var(--space-5)' }}>Health Conditions (optional)</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginBottom: 'var(--space-4)' }}>
              Helps the AI give appropriate recommendations. This data is not shared.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[
                ['asthma', 'Asthma or respiratory condition in family'],
                ['heartCondition', 'Heart condition in family'],
                ['elderlyMember', 'Elderly member (65+) in family'],
              ].map(([key, label]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer', fontSize: 'var(--text-sm)' }}>
                  <input type="checkbox" checked={form.healthConditions[key]}
                    onChange={e => setForm(f => ({ ...f, healthConditions: { ...f.healthConditions, [key]: e.target.checked } }))}
                    style={{ width: 16, height: 16, accentColor: 'var(--color-teal)' }}
                  /> {label}
                </label>
              ))}
            </div>
          </div>

          {/* Indoor equipment */}
          <div className="card">
            <h2 style={{ fontWeight: 600, marginBottom: 'var(--space-5)' }}>Indoor Equipment</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[
                ['airPurifier', 'Air purifier'],
                ['acUnit', 'Air conditioning unit'],
                ['ventilationFan', 'Ventilation fan / exhaust'],
              ].map(([key, label]) => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer', fontSize: 'var(--text-sm)' }}>
                  <input type="checkbox" checked={form.indoorEquipment[key]}
                    onChange={e => setForm(f => ({ ...f, indoorEquipment: { ...f.indoorEquipment, [key]: e.target.checked } }))}
                    style={{ width: 16, height: 16, accentColor: 'var(--color-teal)' }}
                  /> {label}
                </label>
              ))}
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving} style={{ alignSelf: 'flex-start', padding: '12px 28px' }}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </main>
  )
}

const inputStyle = {
  width: '100%', padding: '8px 10px',
  border: '1.5px solid var(--color-border)',
  borderRadius: 'var(--radius-sm)',
  fontSize: 'var(--text-sm)',
  background: 'var(--color-surface)',
}

function Field({ label, children, required }) {
  return (
    <div>
      <label style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>
        {label} {required && <span style={{ color: 'var(--color-red)' }}>*</span>}
      </label>
      {children}
    </div>
  )
}
