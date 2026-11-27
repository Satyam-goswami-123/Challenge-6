import { useState, useRef, useEffect } from 'react'
import { Search, MapPin } from 'lucide-react'
import { searchCities } from '../../services/api'
import { useAQI } from '../../context/AQIContext'

export default function CitySearch({ onSelect, placeholder = 'Search city...' }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const { loadAQI } = useAQI()
  const timeoutRef = useRef(null)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleChange = (e) => {
    const val = e.target.value
    setQuery(val)
    clearTimeout(timeoutRef.current)
    if (val.length < 2) { setResults([]); setOpen(false); return }
    timeoutRef.current = setTimeout(async () => {
      setLoading(true)
      try {
        const res = await searchCities(val)
        setResults(res.data.data.results?.slice(0, 8) || [])
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 400)
  }

  const handleSelect = (cityName) => {
    setQuery(cityName)
    setOpen(false)
    setResults([])
    loadAQI(cityName)
    onSelect?.(cityName)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && query.length >= 2) handleSelect(query)
  }

  return (
    <div ref={containerRef} className="city-search" style={{ position: 'relative' }}>
      <div style={{ position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)', pointerEvents: 'none' }} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Search for a city"
          aria-autocomplete="list"
          aria-expanded={open}
          style={{
            width: '100%',
            padding: '8px 12px 8px 34px',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            fontSize: 'var(--text-sm)',
            outline: 'none',
            transition: 'var(--transition)',
            background: 'var(--color-surface)',
          }}
          onFocus={(e) => { e.target.style.borderColor = 'var(--color-teal)' }}
          onBlur={(e) => { e.target.style.borderColor = 'var(--color-border)' }}
        />
      </div>

      {open && (
        <ul
          role="listbox"
          aria-label="City suggestions"
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            background: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-md)',
            zIndex: 50,
            marginTop: 4,
            maxHeight: 240,
            overflowY: 'auto',
            listStyle: 'none',
          }}
        >
          {loading && <li style={{ padding: '10px 12px', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>Searching...</li>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <li style={{ padding: '10px 12px', color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
              No results. Press Enter to search "{query}" directly.
            </li>
          )}
          {results.map((r, i) => (
            <li key={i} role="option">
              <button
                onClick={() => handleSelect(r.station?.name || query)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-primary)',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'none'}
              >
                <MapPin size={14} aria-hidden="true" color="var(--color-text-muted)" />
                {r.station?.name || r.uid}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
