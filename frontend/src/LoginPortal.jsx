import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { engineerLogin, adminLogin, setRoleSession } from './api/client'
import './hb-pages.css'

/* ── Demo credentials ─────────────────────────────────────────── */
const ENG_CREDS = [
  { id: 'eng001', pin: '1234', name: 'Suresh Kumar B.',  ward: 'Indiranagar' },
  { id: 'eng002', pin: '2345', name: 'Priya Sharma',     ward: 'Koramangala' },
  { id: 'eng003', pin: '3456', name: 'Mohammed Rashid',  ward: 'Jayanagar' },
]
const ADM_CREDS = [
  { id: 'admin001', pin: '9999', name: 'Dept. of Roads & Infra' },
  { id: 'admin002', pin: '8888', name: 'BBMP Ward Committee' },
  { id: 'admin003', pin: '7777', name: 'Zone Commissioner' },
]

/* ── Tab icons (inline SVG) ───────────────────────────────────── */
const ICONS = {
  citizen: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="7" r="4" stroke="#FFE500" strokeWidth="1.5" />
      <path d="M3 19c0-4 3.6-7 8-7s8 3 8 7" stroke="#FFE500" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  engineer: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M 3 16 A 8 8 0 0 1 19 16 Z" fill="#FFE500" />
      <rect x="2" y="16" width="18" height="3" rx="1.5" fill="#DA291C" />
      <rect x="10" y="6" width="2" height="10" rx="1" fill="#FFE500" />
    </svg>
  ),
  admin: (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="3" y="10" width="16" height="10" rx="2" stroke="#FFE500" strokeWidth="1.5" />
      <path d="M7 10V7a4 4 0 0 1 8 0v3" stroke="#FFE500" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="11" cy="15" r="1.5" fill="#FFE500" />
    </svg>
  ),
}

/* ── Citizen tab — just navigates to the report form ─────────── */
function CitizenTab() {
  const navigate = useNavigate()
  return (
    <div className="hb-portal-citizen">
      <p className="hb-portal-citizen-intro">
        As a citizen you can report civic issues, track grievance status, and explore
        ward-level data — no login required.
      </p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <button className="hb-btn-primary" style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => navigate('/report')}>
          ✎&nbsp; Report an Issue
        </button>
        <button className="hb-btn-ghost" style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => navigate('/status')}>
          ⧖&nbsp; Track Grievance Status
        </button>
        <button className="hb-btn-ghost" style={{ width: '100%', justifyContent: 'center' }}
          onClick={() => navigate('/map')}>
          ⌖&nbsp; Explore Map
        </button>
      </div>
      <p style={{ fontSize: '0.72rem', color: 'rgba(255,247,232,0.3)', marginTop: '1.2rem', textAlign: 'center' }}>
        No account needed · Your data stays with Namma Bengaluru
      </p>
    </div>
  )
}

/* ── Shared login form (Engineer / Admin) ─────────────────────── */
function LoginForm({ role, demoCreds, onSuccess }) {
  const [empId, setEmpId] = useState('')
  const [pin,   setPin]   = useState('')
  const [err,   setErr]   = useState(null)
  const [busy,  setBusy]  = useState(false)

  const isEng = role === 'engineer'
  const loginFn = isEng ? engineerLogin : adminLogin
  const destination = isEng ? '/engineer-dashboard' : '/admin-dashboard'

  async function handleSubmit(e) {
    e.preventDefault()
    setErr(null); setBusy(true)
    try {
      const res = await loginFn(empId.trim(), pin.trim())
      setRoleSession({ ...res.data, loginType: role })
      onSuccess(destination)
    } catch (ex) {
      setErr(ex?.response?.data?.detail || 'Login failed. Check your credentials.')
    } finally { setBusy(false) }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="hb-field">
        <label className="hb-label">Employee ID</label>
        <input className="hb-input" type="text"
          placeholder={isEng ? 'e.g. eng001' : 'e.g. admin001'}
          value={empId}
          onChange={e => { setEmpId(e.target.value); setErr(null) }}
          autoComplete="username" required />
      </div>
      <div className="hb-field">
        <label className="hb-label">PIN</label>
        <input className="hb-input" type="password" placeholder="4-digit PIN"
          value={pin}
          onChange={e => { setPin(e.target.value); setErr(null) }}
          maxLength={8} autoComplete="current-password" required />
      </div>

      {err && (
        <div style={{
          background: 'rgba(218,41,28,0.12)', border: '1px solid rgba(218,41,28,0.3)',
          borderRadius: 8, padding: '0.6rem 0.9rem', color: '#f87171',
          fontSize: '0.85rem', marginBottom: '0.9rem',
        }}>{err}</div>
      )}

      <button className="hb-btn-primary" type="submit" disabled={busy}
        style={{ width: '100%', justifyContent: 'center' }}>
        {busy
          ? <><span style={{ width: 16, height: 16, border: '2px solid #090608', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'hb-spin 0.7s linear infinite' }} />&nbsp;Logging in&hellip;</>
          : 'Login'}
      </button>

      {/* Demo credentials ---------------------------------------- */}
      <div style={{ marginTop: '1.2rem', borderTop: '1px solid rgba(255,229,0,0.1)', paddingTop: '0.9rem' }}>
        <p style={{ fontSize: '0.7rem', color: 'rgba(255,247,232,0.3)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Demo credentials
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {demoCreds.map(c => (
            <button key={c.id} type="button"
              onClick={() => { setEmpId(c.id); setPin(c.pin); setErr(null) }}
              style={{
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,229,0,0.12)',
                borderRadius: 8, padding: '0.4rem 0.75rem', cursor: 'pointer', textAlign: 'left',
                color: 'rgba(255,247,232,0.65)', fontSize: '0.78rem', fontFamily: 'inherit',
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,229,0,0.06)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
              <span style={{ color: '#FFE500', fontWeight: 700 }}>{c.id}</span>
              &nbsp;/&nbsp;PIN: {c.pin}&nbsp;&nbsp;
              <span style={{ color: 'rgba(255,247,232,0.35)' }}>{c.name}{c.ward ? ` · ${c.ward}` : ''}</span>
            </button>
          ))}
        </div>
      </div>
    </form>
  )
}

/* ── Main portal component ────────────────────────────────────── */
const TABS = [
  { key: 'citizen',  label: 'Citizen',  labelKn: 'ನಾಗರಿಕ' },
  { key: 'engineer', label: 'Engineer', labelKn: 'ಎಂಜಿನಿಯರ್' },
  { key: 'admin',    label: 'Admin',    labelKn: 'ಆಡಳಿತ' },
]

export default function LoginPortal() {
  const navigate    = useNavigate()
  const [tab, setTab] = useState('citizen')

  return (
    <div className="hb-page">
      <div className="hb-flag-stripe" />
      <div className="hb-login-wrap">
        <div className="hb-login-card hb-anim-in" style={{ maxWidth: 420 }}>

          {/* Header */}
          <div className="hb-login-logo">
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="21" stroke="#FFE500" strokeWidth="1.5" fill="rgba(255,229,0,0.06)" />
              <path d="M14 30 L22 14 L30 30 Z" stroke="#DA291C" strokeWidth="1.5" fill="rgba(218,41,28,0.1)" />
              <circle cx="22" cy="22" r="3" fill="#FFE500" />
            </svg>
            <div className="hb-login-logo-title">Portal Access</div>
            <div className="hb-login-logo-sub">Heliri Bengaluru · ಹೇಳಿರಿ ಬೆಂಗಳೂರು</div>
          </div>

          {/* Tab selector */}
          <div style={{
            display: 'flex', gap: '0.35rem', marginBottom: '1.4rem',
            background: 'rgba(255,255,255,0.04)', borderRadius: 10, padding: '4px',
          }}>
            {TABS.map(t => (
              <button key={t.key} type="button"
                onClick={() => setTab(t.key)}
                style={{
                  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
                  gap: '0.2rem', padding: '0.5rem 0.25rem',
                  background: tab === t.key ? 'rgba(218,41,28,0.25)' : 'transparent',
                  border: tab === t.key ? '1px solid rgba(218,41,28,0.5)' : '1px solid transparent',
                  borderRadius: 8, cursor: 'pointer', fontFamily: 'inherit',
                  color: tab === t.key ? '#FFE500' : 'rgba(255,247,232,0.45)',
                  transition: 'all 0.18s',
                }}>
                {ICONS[t.key]}
                <span style={{ fontSize: '0.72rem', fontWeight: tab === t.key ? 700 : 400 }}>
                  {t.label}
                </span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          {tab === 'citizen'  && <CitizenTab />}
          {tab === 'engineer' && (
            <LoginForm role="engineer" demoCreds={ENG_CREDS} onSuccess={dest => navigate(dest)} />
          )}
          {tab === 'admin' && (
            <LoginForm role="admin" demoCreds={ADM_CREDS} onSuccess={dest => navigate(dest)} />
          )}

          {/* Footer */}
          <div style={{ marginTop: '1.4rem', display: 'flex', justifyContent: 'center' }}>
            <button onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', color: 'rgba(255,247,232,0.35)',
                fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit' }}>
              &#8592; Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
