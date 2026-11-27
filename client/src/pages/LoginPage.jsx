import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login as loginAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Wind, AlertTriangle } from 'lucide-react'

export default function LoginPage() {
  const { loginSuccess } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const res = await loginAPI(form)
      loginSuccess(res.data.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.')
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
          <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>Welcome back</h1>
          <p style={{ color: 'var(--color-text-secondary)', marginTop: 4 }}>Log in to your account</p>
        </div>

        <div className="card">
          {error && (
            <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-5)' }}>
              <AlertTriangle size={15} /> {error}
            </div>
          )}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            <div>
              <label htmlFor="email" style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>Email</label>
              <input id="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required autoComplete="email" placeholder="your@email.com"
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
              />
            </div>
            <div>
              <label htmlFor="password" style={{ fontSize: 'var(--text-sm)', fontWeight: 500, display: 'block', marginBottom: 6 }}>Password</label>
              <input id="password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required autoComplete="current-password" placeholder="••••••••"
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%', justifyContent: 'center', padding: '11px' }}>
              {loading ? 'Logging in...' : 'Log In'}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 'var(--space-5)', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--color-teal)', fontWeight: 500 }}>Create one</Link>
          </p>
        </div>
      </div>
    </main>
  )
}
