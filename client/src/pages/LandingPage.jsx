import { Link } from 'react-router-dom'
import { Wind, Shield, Zap, Users, ArrowRight, CheckCircle } from 'lucide-react'
import './LandingPage.css'

const features = [
  { icon: <Wind size={24} />, title: 'Real-Time AQI', desc: 'Live air quality data for cities worldwide. Know exactly what you are breathing.' },
  { icon: <Zap size={24} />, title: 'AI Assistant', desc: 'Ask questions in plain language. Get personalized advice based on your profile and current AQI.' },
  { icon: <Shield size={24} />, title: 'Daily Planner', desc: 'AI-generated morning to night routines adapted to pollution levels and your family schedule.' },
  { icon: <Users size={24} />, title: 'Community', desc: 'Join pollution-reduction challenges. Track collective impact. Share ideas with your community.' },
]

const steps = [
  'Enter your city to see live AQI instantly — no account needed.',
  'Set up your family profile for personalized recommendations.',
  'Ask the AI assistant anything about air quality and safety.',
  'Log sustainable activities and track your environmental impact.',
]

export default function LandingPage() {
  return (
    <main className="landing">
      {/* Hero */}
      <section className="landing-hero">
        <div className="container">
          <div className="hero-badge badge badge-teal" style={{ marginBottom: 'var(--space-5)' }}>
            <Wind size={12} aria-hidden="true" /> GenAI-Powered Air Quality Assistant
          </div>
          <h1 className="hero-title">
            Breathe safer.<br />Live smarter.
          </h1>
          <p className="hero-subtitle">
            AirAware helps families navigate urban air pollution with real-time AQI data,
            personalized AI recommendations, and actionable daily guidance — all in one place.
          </p>
          <div className="hero-actions">
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}>
              Check Your Air Quality <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link to="/register" className="btn btn-outline" style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}>
              Get Personalized Plan
            </Link>
          </div>
          <p className="hero-note">Free to use · No credit card required · Works for any city worldwide</p>
        </div>
      </section>

      {/* Features */}
      <section className="landing-section" aria-labelledby="features-heading">
        <div className="container">
          <h2 id="features-heading" className="section-title">Everything you need to stay safe</h2>
          <p className="section-subtitle">From real-time data to AI-powered advice — AirAware goes beyond just showing AQI numbers.</p>
          <div className="grid-4" style={{ marginTop: 'var(--space-10)' }}>
            {features.map((f, i) => (
              <div key={i} className="card feature-card">
                <div className="feature-icon" aria-hidden="true">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="landing-section landing-alt" aria-labelledby="how-heading">
        <div className="container">
          <h2 id="how-heading" className="section-title">How it works</h2>
          <div className="steps-list">
            {steps.map((step, i) => (
              <div key={i} className="step-item">
                <CheckCircle size={20} color="var(--color-teal)" aria-hidden="true" />
                <span>{step}</span>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 'var(--space-10)' }}>
            <Link to="/dashboard" className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}>
              Start Now — No Sign-Up Needed
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <Wind size={16} color="var(--color-teal)" aria-hidden="true" />
            <strong>AirAware</strong>
          </div>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
            AQI data from WAQI · Weather from OpenWeatherMap · AI by Google Gemini
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-xs)' }}>
            Not a substitute for professional medical advice. Always follow official health guidelines.
          </p>
        </div>
      </footer>
    </main>
  )
}
