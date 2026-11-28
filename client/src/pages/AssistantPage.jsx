import { useState, useRef, useEffect } from 'react'
import { useAQI } from '../context/AQIContext'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { chatWithAI } from '../services/api'
import { Send, AlertTriangle, Bot, User } from 'lucide-react'

const SUGGESTED_QUESTIONS = [
  'Is it safe to go for a morning walk today?',
  'What should my children do during severe smog?',
  'How can I improve indoor air quality cheaply?',
  'What is the best time to travel today?',
  'How can my family reduce its pollution footprint?',
]

export default function AssistantPage() {
  const { aqiData, city } = useAQI()
  const { user } = useAuth()
  const { t } = useLanguage()
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi! I'm AirAware, your personal air quality assistant. I can answer questions about today's air quality in ${city}, give personalized advice, and help your family stay safe. What would you like to know?`,
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const msg = text || input.trim()
    if (!msg || loading) return
    setInput('')

    setMessages(prev => [...prev, { role: 'user', text: msg }])
    setLoading(true)

    try {
      const res = await chatWithAI(msg, city)
      const aiData = res.data.data.response
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: aiData.conversationalReply || aiData.recommendation,
        structured: aiData,
        isDemo: aiData.aiProvider === 'demo',
        demoNotice: aiData.demoNotice,
      }])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: err.response?.data?.message || 'Sorry, I encountered an error. Please try again.',
        isError: true,
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-content">
      <div className="container" style={{ maxWidth: 800 }}>
        <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
          {t.assistant?.title || 'AI Air Quality Assistant'}
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-6)' }}>
          {t.assistant?.subtitle || 'Ask me anything about air quality, your health, or what your family should do today.'}
          {aqiData && <> Current AQI: <strong style={{ color: 'var(--color-teal)' }}>{aqiData.aqi}</strong> in {city}.</>}
        </p>

        {!user && (
          <div className="demo-notice" role="note" style={{ marginBottom: 'var(--space-5)' }}>
            <AlertTriangle size={15} /> Log in to get personalized recommendations based on your family profile.
          </div>
        )}

        {/* Chat window */}
        <div style={{
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-surface)',
          display: 'flex',
          flexDirection: 'column',
          height: 500,
        }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}
               role="log" aria-live="polite" aria-label="Conversation with AI assistant">
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'assistant' ? 'var(--color-teal-50)' : 'var(--color-navy)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} aria-hidden="true">
                  {msg.role === 'assistant'
                    ? <Bot size={16} color="var(--color-teal)" />
                    : <User size={16} color="white" />}
                </div>
                <div style={{ maxWidth: '78%' }}>
                  <div style={{
                    background: msg.role === 'user' ? 'var(--color-navy)' : msg.isError ? '#fee2e2' : 'var(--color-surface-2)',
                    color: msg.role === 'user' ? 'white' : msg.isError ? '#991b1b' : 'var(--color-text-primary)',
                    padding: 'var(--space-3) var(--space-4)',
                    borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    fontSize: 'var(--text-sm)',
                    lineHeight: 1.6,
                  }}>
                    {msg.text}
                  </div>
                  {msg.isDemo && (
                    <div style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 4 }}>
                      ⚠️ {msg.demoNotice}
                    </div>
                  )}
                  {/* Structured details */}
                  {msg.structured && msg.structured.howTo?.length > 0 && (
                    <details style={{ marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                      <summary style={{ cursor: 'pointer', color: 'var(--color-teal)' }}>View detailed steps</summary>
                      <ul style={{ marginTop: 6, paddingLeft: 16, lineHeight: 1.7 }}>
                        {msg.structured.howTo.map((s, j) => <li key={j}>{s}</li>)}
                      </ul>
                      {msg.structured.limitations && <p style={{ marginTop: 4, fontStyle: 'italic' }}>{msg.structured.limitations}</p>}
                    </details>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--color-teal-50)', display: 'flex', alignItems: 'center', justifyContent: 'center' }} aria-hidden="true">
                  <Bot size={16} color="var(--color-teal)" />
                </div>
                <div style={{ background: 'var(--color-surface-2)', padding: 'var(--space-3) var(--space-4)', borderRadius: '12px 12px 12px 2px' }}>
                  <div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} aria-label="AI is thinking" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: 'var(--space-4)', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 'var(--space-3)' }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={t.assistant?.inputPlaceholder || 'Ask about air quality, health, routines...'}
              aria-label="Message to AI assistant"
              maxLength={1000}
              style={{
                flex: 1, padding: '10px var(--space-4)',
                border: '1.5px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
                fontSize: 'var(--text-sm)',
                outline: 'none',
              }}
              onFocus={e => e.target.style.borderColor = 'var(--color-teal)'}
              onBlur={e => e.target.style.borderColor = 'var(--color-border)'}
              disabled={loading}
            />
            <button onClick={() => sendMessage()} className="btn btn-primary" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={15} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Suggested questions */}
        <div style={{ marginTop: 'var(--space-5)' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-3)' }}>
            {t.assistant?.suggestedTitle || 'Try asking:'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {SUGGESTED_QUESTIONS.map((q, i) => (
              <button key={i} onClick={() => sendMessage(q)}
                style={{
                  padding: '6px 12px', fontSize: 'var(--text-xs)',
                  border: '1px solid var(--color-border)', borderRadius: 999,
                  background: 'var(--color-surface)', color: 'var(--color-text-secondary)',
                  cursor: 'pointer', transition: 'var(--transition)',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-teal-50)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', marginTop: 'var(--space-5)', textAlign: 'center' }}>
          {t.assistant?.disclaimer || 'Not medical advice. Always follow official health guidelines and consult a doctor for health concerns.'}
        </p>
      </div>
    </main>
  )
}
