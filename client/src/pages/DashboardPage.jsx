import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAQI } from '../context/AQIContext'
import { useLanguage } from '../context/LanguageContext'
import { getAQICategory } from '../utils/aqiUtils'
import AQIGauge from '../components/dashboard/AQIGauge'
import PollutantCard from '../components/dashboard/PollutantCard'
import CitySearch from '../components/common/CitySearch'
import { MapPin, Thermometer, Wind, Droplets, Eye, RefreshCw, AlertTriangle, ChevronRight } from 'lucide-react'

export default function DashboardPage() {
  const { aqiData, weatherData, city, loading, error, lastFetched, loadAQI } = useAQI()
  const { t } = useLanguage()

  useEffect(() => {
    if (!aqiData) loadAQI()
  }, [aqiData, loadAQI])

  const category = aqiData ? getAQICategory(aqiData.aqi) : null

  return (
    <main className="page-content">
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
          <div>
            <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-1)' }}>
              {t.dashboard?.title || 'Air Quality Dashboard'}
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
              <MapPin size={14} aria-hidden="true" />
              <span>{city}</span>
              {lastFetched && <span style={{ color: 'var(--color-text-muted)' }} aria-live="polite">· Updated {lastFetched.toLocaleTimeString()}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ width: 220 }}>
              <CitySearch placeholder={t.dashboard?.searchPlaceholder || 'Change city...'} />
            </div>
            <button onClick={() => loadAQI()} className="btn btn-ghost" disabled={loading} aria-label="Refresh air quality data">
              <RefreshCw size={15} className={loading ? 'spin' : ''} aria-hidden="true" /> {t.dashboard?.refresh || 'Refresh'}
            </button>
          </div>
        </div>

        {/* Demo notice */}
        {aqiData?.dataSource === 'demo' && (
          <div className="demo-notice" role="alert" style={{ marginBottom: 'var(--space-6)' }}>
            <AlertTriangle size={16} aria-hidden="true" />
            <div>
              <strong>Demo Mode:</strong> {aqiData.demoNotice || 'Live AQI data unavailable — showing sample data for demonstration.'}
              <span> Configure your WAQI API token for real data.</span>
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="demo-notice" role="alert" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-6)' }}>
            <AlertTriangle size={16} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading */}
        {loading && !aqiData && (
          <div className="state-box">
            <div className="spinner" aria-label="Loading air quality data" />
            <p>Fetching air quality data for {city}...</p>
          </div>
        )}

        {aqiData && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-6)' }}>
            {/* Main AQI Card */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
              <AQIGauge aqi={aqiData.aqi} size={200} />
              {category && (
                <span className={`badge ${category.badgeClass}`} style={{ fontSize: 'var(--text-sm)', padding: '4px 14px' }}>
                  {category.label}
                </span>
              )}
              <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                {category?.description}
              </p>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                Data: {aqiData.dataSource} · Station: {aqiData.station}
              </div>
              <Link to="/air-quality" className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}>
                {t.dashboard?.viewDetails || 'View Full Details'} <ChevronRight size={15} aria-hidden="true" />
              </Link>
            </div>

            {/* Right column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
              {/* Weather */}
              {weatherData && (
                <div className="card">
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
                    {t.dashboard?.weather || 'Weather'} — {weatherData.city}
                    {weatherData.dataSource === 'demo' && <span className="badge badge-yellow" style={{ marginLeft: 8 }}>Demo</span>}
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                    <WeatherStat icon={<Thermometer size={16} />} label="Temperature" value={`${weatherData.temperature}°C (feels ${weatherData.feelsLike}°C)`} />
                    <WeatherStat icon={<Droplets size={16} />} label="Humidity" value={`${weatherData.humidity}%`} />
                    <WeatherStat icon={<Wind size={16} />} label="Wind" value={`${weatherData.windSpeed} m/s ${weatherData.windDirection}`} />
                    {weatherData.visibility && <WeatherStat icon={<Eye size={16} />} label="Visibility" value={`${(weatherData.visibility / 1000).toFixed(1)} km`} />}
                  </div>
                  <div style={{ marginTop: 'var(--space-3)', textTransform: 'capitalize', color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)' }}>
                    {weatherData.description}
                  </div>
                </div>
              )}

              {/* Precautions */}
              {aqiData.precautions?.length > 0 && (
                <div className="card">
                  <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                    {t.dashboard?.precautions || 'Health Precautions'}
                  </h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                    {aqiData.precautions.map((p, i) => (
                      <li key={i} style={{ display: 'flex', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                        <span style={{ color: 'var(--color-teal)', flexShrink: 0 }}>•</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Quick links */}
              <div className="card">
                <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                  {t.dashboard?.actionsTitle || 'What would you like to do?'}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                  {[
                    { to: '/assistant', label: '💬 Ask the AI Assistant' },
                    { to: '/planner', label: '📋 Generate Daily Routine' },
                    { to: '/indoor', label: '🏠 Indoor Air Quality Guide' },
                    { to: '/sustainable', label: '🚲 Sustainable Alternatives' },
                  ].map(l => (
                    <Link key={l.to} to={l.to} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: 'var(--space-3) var(--space-4)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-surface-2)',
                      fontSize: 'var(--text-sm)',
                      color: 'var(--color-text-primary)',
                      transition: 'var(--transition)',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-teal-50)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface-2)'}
                    >
                      {l.label} <ChevronRight size={14} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pollutants */}
        {aqiData?.pollutants && (
          <div style={{ marginTop: 'var(--space-6)' }}>
            <PollutantCard pollutants={aqiData.pollutants} />
          </div>
        )}
      </div>
    </main>
  )
}

function WeatherStat({ icon, label, value }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
      <span style={{ color: 'var(--color-teal)', marginTop: 1, flexShrink: 0 }} aria-hidden="true">{icon}</span>
      <div>
        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{label}</div>
        <div style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>{value}</div>
      </div>
    </div>
  )
}
