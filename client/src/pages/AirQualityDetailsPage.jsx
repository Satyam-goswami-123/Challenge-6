import { useEffect, useState } from 'react'
import { useAQI } from '../context/AQIContext'
import { getAQICategory, AQI_CATEGORIES, POLLUTANT_LABELS, POLLUTANT_UNITS } from '../utils/aqiUtils'
import { RadialBarChart, RadialBar, Tooltip, ResponsiveContainer } from 'recharts'
import { AlertTriangle, Info } from 'lucide-react'

export default function AirQualityDetailsPage() {
  const { aqiData, weatherData, city, loading, loadAQI } = useAQI()

  useEffect(() => { if (!aqiData) loadAQI() }, [])

  const category = aqiData ? getAQICategory(aqiData.aqi) : null
  const pollutants = aqiData?.pollutants || {}

  return (
    <main className="page-content">
      <div className="container">
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
          Air Quality Details — {city}
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: 'var(--space-8)', fontSize: 'var(--text-sm)' }}>
          Detailed breakdown of pollutants and AQI health scale.
        </p>

        {aqiData?.dataSource === 'demo' && (
          <div className="demo-notice" role="alert" style={{ marginBottom: 'var(--space-6)' }}>
            <AlertTriangle size={16} /> <strong>Demo Mode:</strong> These are sample values, not live readings.
          </div>
        )}

        {loading && <div className="state-box"><div className="spinner" /></div>}

        {aqiData && (
          <div style={{ display: 'grid', gap: 'var(--space-6)' }}>
            {/* AQI Scale */}
            <div className="card">
              <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>
                AQI Health Scale
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {AQI_CATEGORIES.map(cat => (
                  <div key={cat.label} style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                    padding: 'var(--space-3) var(--space-4)',
                    borderRadius: 'var(--radius-sm)',
                    background: cat.label === category?.label ? `${cat.hex}18` : 'transparent',
                    border: cat.label === category?.label ? `1.5px solid ${cat.hex}` : '1.5px solid transparent',
                    transition: 'var(--transition)',
                  }}>
                    <div style={{ width: 14, height: 14, borderRadius: '50%', background: cat.hex, flexShrink: 0 }} aria-hidden="true" />
                    <span style={{ fontWeight: 600, minWidth: 60, fontSize: 'var(--text-sm)' }}>{cat.min}–{cat.max}</span>
                    <span style={{ fontWeight: 600, minWidth: 220, fontSize: 'var(--text-sm)', color: cat.hex }}>{cat.label}</span>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>{cat.description}</span>
                    {cat.label === category?.label && (
                      <span className={`badge ${cat.badgeClass}`} style={{ marginLeft: 'auto', flexShrink: 0 }}>Current</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Pollutant detail cards */}
            <div className="card">
              <h2 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>
                Pollutant Breakdown
              </h2>
              {Object.keys(pollutants).filter(k => pollutants[k] != null).length === 0 ? (
                <p style={{ color: 'var(--color-text-muted)' }}>Pollutant data not available for this station.</p>
              ) : (
                <div className="grid-3">
                  {Object.entries(pollutants).filter(([, v]) => v != null).map(([key, value]) => (
                    <div key={key} style={{
                      background: 'var(--color-surface-2)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 'var(--space-5)',
                    }}>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontWeight: 500, marginBottom: 4 }}>
                        {POLLUTANT_LABELS[key] || key.toUpperCase()}
                      </div>
                      <div style={{ fontSize: 'var(--text-3xl)', fontWeight: 800, color: 'var(--color-teal)' }}>{value.toFixed(1)}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>{POLLUTANT_UNITS[key] || ''}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dominant pollutant info */}
            {aqiData.dominantPollutant && (
              <div className="card" style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
                <Info size={20} color="var(--color-teal)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
                <div>
                  <strong>Dominant Pollutant Today: {POLLUTANT_LABELS[aqiData.dominantPollutant] || aqiData.dominantPollutant.toUpperCase()}</strong>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)', marginTop: 4 }}>
                    The AQI reading is primarily driven by {POLLUTANT_LABELS[aqiData.dominantPollutant] || aqiData.dominantPollutant}. 
                    This is what most contributes to health risk today.
                  </p>
                </div>
              </div>
            )}

            {/* Data provenance */}
            <div className="card" style={{ background: 'var(--color-surface-2)', border: 'none' }}>
              <h3 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>Data Information</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
                <li>Source: {aqiData.dataSource === 'live' ? 'World Air Quality Index (WAQI) — Live data' : aqiData.dataSource === 'cached' ? 'WAQI — Cached data (up to 10 min old)' : 'Demo / Sample data — not real readings'}</li>
                <li>Station: {aqiData.station || 'Unknown'}</li>
                <li>Last updated: {aqiData.updatedAt ? new Date(aqiData.updatedAt).toLocaleString() : 'Unknown'}</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
