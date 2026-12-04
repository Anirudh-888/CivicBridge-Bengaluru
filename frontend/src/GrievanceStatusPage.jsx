import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchReportStatus } from './api/client'
import './hb-pages.css'

// Five-step progress lifecycle, matching backend progress_status values
const STEPS = [
  { key: 'SUBMITTED',   label: 'Submitted',            labelKn: '\u0cb8\u0cb2\u0ccd\u0cb2\u0cbf\u0c95\u0cc6',                                        icon: '\uD83D\uDCCB' },
  { key: 'VERIFIED',    label: 'Verified',              labelKn: '\u0caa\u0cb0\u0cbf\u0cb6\u0cc0\u0cb2\u0cbf\u0ca4',                                    icon: '\u2713' },
  { key: 'ASSIGNED',    label: 'Assigned to Engineer',  labelKn: '\u0c8e\u0c82\u0c9c\u0cbf\u0ca8\u0cbf\u0caf\u0cb0\u0ccd\u0c97\u0cc6 \u0ca8\u0cbf\u0caf\u0ccb\u0c9c\u0cbf\u0ca4', icon: '\uD83D\uDEE0' },
  { key: 'IN_PROGRESS', label: 'Work In Progress',      labelKn: '\u0c95\u0cc6\u0cb2\u0cb8 \u0caa\u0ccd\u0cb0\u0c97\u0ca4\u0cbf\u0caf\u0cb2\u0ccd\u0cb2\u0cbf\u0ca6\u0cc6',       icon: '\u2692' },
  { key: 'RESOLVED',    label: 'Resolved',              labelKn: '\u0caa\u0cb0\u0cbf\u0cb9\u0cbe\u0cb0',                                               icon: '\u2714' },
]

const STATUS_BADGE = {
  SUBMITTED:   'hb-badge-red',
  VERIFIED:    'hb-badge-yellow',
  ASSIGNED:    'hb-badge-yellow',
  IN_PROGRESS: 'hb-badge-yellow',
  RESOLVED:    'hb-badge-green',
}

export default function GrievanceStatusPage() {
  const navigate         = useNavigate()
  const [params]         = useSearchParams()
  const [input, setInput]   = useState(params.get('ref') || '')
  const [queried, setQ]     = useState(params.get('ref') ? params.get('ref').trim() : '')
  const [lang, setLang]     = useState('en')

  // Data state
  const [loading, setLoading]   = useState(false)
  const [status, setStatus]     = useState(null)   // ReportStatusRead from backend
  const [notFound, setNotFound] = useState(false)
  const [apiErr, setApiErr]     = useState(null)

  // Fetch whenever queried changes
  useEffect(() => {
    if (!queried) return
    setLoading(true)
    setStatus(null)
    setNotFound(false)
    setApiErr(null)

    fetchReportStatus(queried)
      .then(res => setStatus(res.data))
      .catch(err => {
        if (err?.response?.status === 404) {
          setNotFound(true)
        } else {
          const detail = err?.response?.data?.detail
          setApiErr(typeof detail === 'string' ? detail : 'Failed to fetch status. Is the backend running?')
        }
      })
      .finally(() => setLoading(false))
  }, [queried])

  function handleLookup(e) {
    e.preventDefault()
    const trimmed = input.trim()
    if (trimmed) setQ(trimmed)
  }

  // Derive current step index from progress_status
  const currentStepIdx = status
    ? STEPS.findIndex(s => s.key === status.progress_status)
    : -1

  return (
    <div className="hb-page">
      <header className="hb-page-header">
        <button className="hb-back-btn" onClick={() => navigate('/')}>&#8592; Home</button>
        <span className="hb-page-title">
          {lang === 'en' ? 'Grievance Status' : '\u0ca6\u0cc2\u0cb0\u0cbf\u0ca8 \u0cb8\u0ccd\u0ca5\u0cbf\u0ca4\u0cbf'}
        </span>
        <button
          className="hb-btn-ghost"
          style={{ marginLeft: 'auto', fontSize: '0.78rem', padding: '0.25rem 0.7rem' }}
          onClick={() => setLang(l => l === 'en' ? 'kn' : 'en')}
        >
          {lang === 'en' ? '\u0c95\u0ca8\u0ccd\u0ca8\u0ca1' : 'EN'}
        </button>
      </header>

      <div className="hb-container-sm">

        {/* Lookup form */}
        <div className="hb-card hb-glow-gold" style={{ marginBottom: '1.5rem' }}>
          <p className="hb-section-label">Enter Tracking ID</p>
          <form onSubmit={handleLookup} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <input
              className="hb-input" style={{ flex: '1 1 200px', minWidth: 0 }}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="HB-2026-XXXXX"
              spellCheck="false"
              autoComplete="off"
            />
            <button className="hb-btn-primary" type="submit" disabled={loading}>
              {loading ? '\u2026' : (lang === 'en' ? 'Track' : '\u0c9f\u0ccd\u0cb0\u0ccd\u0caf\u0cbe\u0c95\u0ccd')}
            </button>
          </form>
          <p style={{ fontSize: '0.75rem', color: 'rgba(255,247,232,0.4)', marginTop: '0.5rem' }}>
            You received this ID when you submitted your grievance report.
          </p>
        </div>

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '2rem 0', color: 'rgba(255,247,232,0.5)' }}>
            <span style={{
              display: 'inline-block', width: 28, height: 28,
              border: '3px solid rgba(255,229,0,0.25)', borderTopColor: '#FFE500',
              borderRadius: '50%', animation: 'hb-spin 0.8s linear infinite',
            }} />
            <p style={{ marginTop: '0.75rem', fontSize: '0.88rem' }}>Looking up your report&#x2026;</p>
            <style>{`@keyframes hb-spin { to { transform: rotate(360deg) } }`}</style>
          </div>
        )}

        {/* Not found */}
        {!loading && notFound && (
          <div className="hb-card" style={{ textAlign: 'center', color: 'rgba(255,247,232,0.5)' }}>
            <p style={{ fontSize: '1.2rem', marginBottom: '0.4rem' }}>&#128269;</p>
            <p>No grievance found for <strong style={{ color: '#FFE500' }}>{queried}</strong>.</p>
            <p style={{ fontSize: '0.8rem', marginTop: '0.4rem' }}>
              Please check the ID and try again.
            </p>
          </div>
        )}

        {/* API error */}
        {!loading && apiErr && (
          <div style={{
            background: 'rgba(218,41,28,0.12)', border: '1px solid rgba(218,41,28,0.3)',
            borderRadius: 8, padding: '0.75rem 1rem', color: '#f87171', fontSize: '0.88rem',
          }}>
            <strong>Error:</strong> {apiErr}
          </div>
        )}

        {/* Status result */}
        {!loading && status && (
          <>
            {/* Summary card */}
            <div className="hb-card hb-glow-red" style={{ marginBottom: '1.25rem' }}>
              <div style={{
                display: 'flex', justifyContent: 'space-between',
                alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem',
              }}>
                <div>
                  <p style={{ color: '#FFE500', fontSize: '1.1rem', fontWeight: 700 }}>
                    #{status.tracking_ref || status.id}
                  </p>
                  <p style={{ color: 'rgba(255,247,232,0.55)', fontSize: '0.82rem' }}>
                    {status.category.replace('_', ' ')} {status.ward ? `\u2022 ${status.ward}` : ''}
                  </p>
                </div>
                <span className={`hb-badge ${STATUS_BADGE[status.progress_status] || 'hb-badge-muted'}`}>
                  {STEPS.find(s => s.key === status.progress_status)?.label || status.progress_status}
                </span>
              </div>
              <p style={{ fontSize: '0.9rem', color: '#fff7e8', marginTop: '0.75rem', fontWeight: 500 }}>
                {status.title}
              </p>
              {status.description && (
                <p style={{ fontSize: '0.82rem', color: 'rgba(255,247,232,0.55)', marginTop: '0.3rem' }}>
                  {status.description}
                </p>
              )}
              <hr className="hb-divider" />
              <div style={{ display: 'flex', gap: '1rem 1.75rem', flexWrap: 'wrap' }}>
                <div className="hb-metric">
                  <span className="hb-metric-label">Submitted</span>
                  <span style={{ color: '#fff7e8', fontSize: '0.9rem', fontWeight: 600 }}>
                    {new Date(status.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                {status.department && (
                  <div className="hb-metric">
                    <span className="hb-metric-label">Department</span>
                    <span style={{ color: '#fff7e8', fontSize: '0.9rem', fontWeight: 600 }}>
                      {status.department}
                    </span>
                  </div>
                )}
                {status.engineer_name && (
                  <div className="hb-metric">
                    <span className="hb-metric-label">Engineer</span>
                    <span style={{ color: '#fff7e8', fontSize: '0.9rem', fontWeight: 600 }}>
                      {status.engineer_name}
                    </span>
                  </div>
                )}
                {status.expected_resolution && (
                  <div className="hb-metric">
                    <span className="hb-metric-label">Expected by</span>
                    <span style={{ color: '#FFE500', fontSize: '0.9rem', fontWeight: 600 }}>
                      {status.expected_resolution}
                    </span>
                  </div>
                )}
                <div className="hb-metric">
                  <span className="hb-metric-label">Upvotes</span>
                  <span style={{ color: '#FFE500', fontSize: '0.9rem', fontWeight: 600 }}>
                    {status.upvote_count}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress timeline */}
            <div className="hb-card" style={{ marginBottom: '1.25rem' }}>
              <p className="hb-section-label">Progress</p>
              <div style={{ position: 'relative', paddingLeft: '2.5rem' }}>
                <div style={{
                  position: 'absolute', left: '0.85rem', top: '1.1rem', bottom: '1.1rem',
                  width: 2, background: 'rgba(255,229,0,0.15)', borderRadius: 1,
                }} />
                {STEPS.map((step, i) => {
                  const done    = i <= currentStepIdx
                  const current = i === currentStepIdx
                  return (
                    <div key={step.key} style={{ position: 'relative', marginBottom: i < STEPS.length - 1 ? '1.5rem' : 0 }}>
                      <div style={{
                        position: 'absolute', left: '-2.05rem', top: '0.1rem',
                        width: 30, height: 30, borderRadius: '50%',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: done ? (current ? 'rgba(255,229,0,0.18)' : 'rgba(255,229,0,0.08)') : 'rgba(255,255,255,0.05)',
                        border: done
                          ? `2px solid ${current ? '#FFE500' : 'rgba(255,229,0,0.45)'}`
                          : '2px solid rgba(255,255,255,0.12)',
                        fontSize: '0.85rem',
                        animation: current ? 'hb-pulse 1.8s ease-in-out infinite' : 'none',
                      }}>
                        {done ? step.icon : ''}
                      </div>
                      <div style={{ paddingLeft: '0.5rem' }}>
                        <p style={{
                          fontWeight: current ? 700 : 500,
                          color: done
                            ? (current ? '#FFE500' : 'rgba(255,247,232,0.85)')
                            : 'rgba(255,247,232,0.3)',
                          fontSize: '0.9rem',
                        }}>
                          {lang === 'kn' ? step.labelKn : step.label}
                          {current && (
                            <span style={{
                              marginLeft: '0.5rem', fontSize: '0.72rem',
                              background: 'rgba(255,229,0,0.12)', color: '#FFE500',
                              borderRadius: 4, padding: '0 0.4rem',
                            }}>NOW</span>
                          )}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Activity log */}
            {status.activity_log && status.activity_log.length > 0 && (
              <div className="hb-card">
                <p className="hb-section-label">Activity Log</p>
                {status.activity_log.map((entry, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: '0.75rem',
                    marginBottom: i < status.activity_log.length - 1 ? '0.9rem' : 0,
                  }}>
                    <div style={{
                      width: 2, background: 'rgba(255,229,0,0.2)', borderRadius: 1,
                      flexShrink: 0, marginTop: '0.4rem', alignSelf: 'stretch',
                    }} />
                    <div>
                      <p style={{ fontSize: '0.75rem', color: 'rgba(255,247,232,0.4)', marginBottom: '0.15rem' }}>
                        {entry.timestamp}
                      </p>
                      <p style={{ fontSize: '0.88rem', color: 'rgba(255,247,232,0.85)' }}>
                        {entry.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        <style>{`
          @keyframes hb-spin  { to { transform: rotate(360deg) } }
          @keyframes hb-pulse { 0%,100%{box-shadow:0 0 0 0 rgba(255,229,0,0.25)} 50%{box-shadow:0 0 0 6px rgba(255,229,0,0)} }
        `}</style>
      </div>
    </div>
  )
}
