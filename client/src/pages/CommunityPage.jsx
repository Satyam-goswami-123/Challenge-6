import { useState, useEffect } from 'react'
import { getChallenges, joinChallenge, updateChallengeProgress, shareIdea, getIdeas } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Users, Target, Lightbulb, AlertTriangle } from 'lucide-react'

export default function CommunityPage() {
  const { user } = useAuth()
  const [challenges, setChallenges] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [ideaText, setIdeaText] = useState({})
  const [joinedIds, setJoinedIds] = useState(new Set())
  const [submitting, setSubmitting] = useState(null)

  useEffect(() => { loadChallenges() }, [])

  const loadChallenges = async () => {
    setLoading(true)
    try {
      const res = await getChallenges()
      setChallenges(res.data.data.challenges)
    } catch { setError('Failed to load challenges.') }
    finally { setLoading(false) }
  }

  const handleJoin = async (id) => {
    if (!user) { setError('Please log in to join challenges.'); return }
    setSubmitting(id)
    try {
      await joinChallenge(id)
      setJoinedIds(s => new Set([...s, id]))
    } catch (err) { setError(err.response?.data?.message || 'Failed to join.') }
    finally { setSubmitting(null) }
  }

  const handleShareIdea = async (id) => {
    if (!user) { setError('Please log in to share ideas.'); return }
    const text = ideaText[id]?.trim()
    if (!text) return
    setSubmitting(`idea-${id}`)
    try {
      await shareIdea(id, text)
      setIdeaText(prev => ({ ...prev, [id]: '' }))
      setError('') 
      alert('Idea shared with the community!')
    } catch (err) { setError(err.response?.data?.message || 'Failed to share idea.') }
    finally { setSubmitting(null) }
  }

  const pct = (challenge) => Math.min(100, Math.round((challenge.totalProgress / challenge.goal) * 100))

  return (
    <main className="page-content">
      <div className="container">
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>Community Challenges</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-8)' }}>
          Join pollution-reduction challenges. Track collective progress. Share ideas.
        </p>

        {error && <div className="demo-notice" style={{ background: '#fee2e2', borderColor: '#ef4444', color: '#991b1b', marginBottom: 'var(--space-5)' }}><AlertTriangle size={15} /> {error}</div>}
        {loading && <div className="state-box"><div className="spinner" /></div>}

        {!loading && challenges.length === 0 && (
          <div className="state-box">
            <Users size={48} color="var(--color-teal)" />
            <h3>No active challenges</h3>
            <p>Check back soon — community challenges will appear here.</p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {challenges.map(c => (
            <div key={c._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
                <div>
                  <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{c.title}</h3>
                  <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginTop: 4 }}>{c.description}</p>
                  <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 8, fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
                    <span>Target: {c.goal} {c.unit}</span>
                    <span>Ends: {new Date(c.endDate).toLocaleDateString()}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Users size={12} /> {(c.participants || []).length} participants
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleJoin(c._id)}
                  className={joinedIds.has(c._id) ? 'btn btn-ghost' : 'btn btn-primary'}
                  disabled={submitting === c._id || joinedIds.has(c._id)}
                >
                  {joinedIds.has(c._id) ? '✓ Joined' : submitting === c._id ? 'Joining...' : 'Join Challenge'}
                </button>
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: 'var(--space-5)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                  <span>Community Progress</span>
                  <span>{c.totalProgress || 0} / {c.goal} {c.unit} ({pct(c)}%)</span>
                </div>
                <div style={{ height: 8, background: 'var(--color-surface-2)', borderRadius: 999, overflow: 'hidden' }} role="progressbar" aria-valuenow={pct(c)} aria-valuemin={0} aria-valuemax={100} aria-label={`${c.title} progress`}>
                  <div style={{ height: '100%', width: `${pct(c)}%`, background: 'var(--color-teal)', borderRadius: 999, transition: 'width 0.5s ease' }} />
                </div>
              </div>

              {/* Share idea */}
              <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                <Lightbulb size={18} color="var(--color-teal)" style={{ marginTop: 10, flexShrink: 0 }} aria-hidden="true" />
                <div style={{ flex: 1 }}>
                  <input
                    type="text"
                    value={ideaText[c._id] || ''}
                    onChange={e => setIdeaText(prev => ({ ...prev, [c._id]: e.target.value }))}
                    placeholder="Share a pollution-reduction idea with the community..."
                    maxLength={500}
                    style={{ width: '100%', padding: '8px 12px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--text-sm)' }}
                    onFocus={e => e.target.style.borderColor = 'var(--color-teal)'}
                    onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
                  />
                </div>
                <button
                  onClick={() => handleShareIdea(c._id)}
                  className="btn btn-outline"
                  disabled={submitting === `idea-${c._id}` || !ideaText[c._id]?.trim()}
                >
                  Share
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
