import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as registerAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Wind, AlertTriangle } from 'lucide-react'

export default function RegisterPage() {
  const { loginSuccess } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', city: 'Delhi' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return }
    setLoading(true); setError('')
    try {
      const res = await registerAPI(form)
      loginSuccess(res.data.data)
      navigate('/profile')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally { setLoading(false) }
  }

  return (
    <main style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', background: 'var(--color-bg)' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 'var(--space-3)' }}>
            <Wind size={24} color="var(--color-teal)" />
            <span style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>AirAware</span>
          </div>
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>Create your account</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>Get personalized air quality guidance</p>
        </div>

        <div className="card">
          {error && (
            <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-5)' }}>
              <AlertTriangle size={15} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {[
              { id: 'name', label: 'Full Name', type: 'text', key: 'name', placeholder: 'Your name', auto: 'name' },
              { id: 'email', label: 'Email', type: 'email', key: 'email', placeholder: 'your@email.com', auto: 'email' },
              { id: 'city', label: 'Your City', type: 'text', key: 'city', placeholder: 'e.g. Delhi', auto: 'address-level2' },
              { id: 'password', label: 'Password (min 8 chars)', type: 'password', key: 'password', placeholder: '••••••••', auto: 'new-password' },
            ].map(f => (
              <div key={f.id}>
                <label htmlFor={f.id} style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>{f.label}</label>
                <input id={f.id} type={f.type} value={form[f.key]} onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                  required autoComplete={f.auto} placeholder={f.placeholder}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
                />
              </div>
            ))}
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--color-teal)', fontWeight: 500 }}>Log in</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
