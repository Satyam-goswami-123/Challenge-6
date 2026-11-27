import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useAQI } from '../../context/AQIContext'
import { useLanguage } from '../../context/LanguageContext'
import CitySearch from './CitySearch'
import { Wind, Menu, X, User, LogOut, Globe } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { city } = useAQI()
  const { lang, toggleLanguage, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const navLinks = [
    { to: '/dashboard', label: t.nav.dashboard },
    { to: '/assistant', label: t.nav.assistant },
    { to: '/planner', label: t.nav.planner },
    { to: '/tracker', label: t.nav.tracker },
    { to: '/community', label: t.nav.community },
  ]

  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand" aria-label="AirAware Home">
          <Wind size={22} color="var(--color-teal)" aria-hidden="true" />
          <span>AirAware</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          {navLinks.map(l => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="navbar-actions">
          {/* Language Toggle Button */}
          <button
            onClick={toggleLanguage}
            className="btn btn-ghost"
            style={{ padding: '6px 10px', fontSize: 'var(--text-xs)', border: '1px solid var(--color-border)', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '4px' }}
            aria-label={`Switch language. Current language is ${lang === 'en' ? 'English' : 'Hindi'}`}
            title="Switch Language (English / हिंदी)"
          >
            <Globe size={14} aria-hidden="true" />
            <span style={{ fontWeight: 600 }}>{lang === 'en' ? 'हिन्दी' : 'English'}</span>
          </button>

          {user ? (
            <>
              <Link to="/profile" className="btn btn-ghost" title={t.nav.profile}>
                <User size={16} aria-hidden="true" /> {user.name?.split(' ')[0]}
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost" title={t.nav.logout} aria-label={t.nav.logout}>
                <LogOut size={16} aria-hidden="true" />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">{t.nav.login}</Link>
              <Link to="/register" className="btn btn-primary">{t.nav.register}</Link>
            </>
          )}
        </div>

        <button
          className="navbar-hamburger"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(v => !v)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {menuOpen && (
        <div className="navbar-mobile" role="dialog" aria-modal="true" aria-label="Mobile navigation">
          <div style={{ padding: '8px 16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={toggleLanguage}
              className="btn btn-ghost"
              style={{ fontSize: 'var(--text-xs)', border: '1px solid var(--color-border)', borderRadius: '999px', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Globe size={14} />
              <span>{lang === 'en' ? 'हिन्दी में बदलें' : 'Switch to English'}</span>
            </button>
          </div>
          {navLinks.map(l => (
            <NavLink key={l.to} to={l.to} className="mobile-link" onClick={() => setMenuOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <>
              <Link to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>{t.nav.profile}</Link>
              <button onClick={() => { handleLogout(); setMenuOpen(false); }} className="mobile-link">{t.nav.logout}</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>{t.nav.login}</Link>
              <Link to="/register" className="mobile-link" onClick={() => setMenuOpen(false)}>{t.nav.register}</Link>
            </>
          )}
        </div>
      )}
    </header>
  )
}
