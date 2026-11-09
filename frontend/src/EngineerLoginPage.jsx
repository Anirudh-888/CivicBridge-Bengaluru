import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { engineerLogin, setRoleSession } from './api/client'
import './hb-pages.css'

const DEMO_CREDS = [
  { id: 'eng001', pin: '1234', name: 'Suresh Kumar B.',  ward: 'Indiranagar' },
  { id: 'eng002', pin: '2345', name: 'Priya Sharma',     ward: 'Koramangala' },
  { id: 'eng003', pin: '3456', name: 'Mohammed Rashid',  ward: 'Jayanagar' },
]

export default function EngineerLoginPage() {
  const navigate       = useNavigate()
  const [lang, setLang]   = useState('en')
  const [empId, setEmpId] = useState('')
  const [pin,   setPin]   = useState('')
  const [err,   setErr]   = useState(null)
  const [busy,  setBusy]  = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErr(null); setBusy(true)
    try {
      const res = await engineerLogin(empId.trim(), pin.trim())
      setRoleSession({ ...res.data, loginType: 'engineer' })
      navigate('/engineer-dashboard')
    } catch (ex) {
      setErr(ex?.response?.data?.detail || 'Login failed. Check your credentials.')
    } finally { setBusy(false) }
  }

  function quickLogin(cred) {
    setEmpId(cred.id); setPin(cred.pin)
  }

  return (
    <div className="hb-page">
      <div className="hb-flag-stripe" />
      <div className="hb-login-wrap">
        <div className="hb-login-card hb-anim-in">
          <div className="hb-login-logo">
            {/* Hard-hat icon */}
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="21" stroke="#DA291C" strokeWidth="1.5" fill="rgba(218,41,28,0.08)" />
              <path d="M 10 28 A 12 12 0 0 1 34 28 Z" fill="#FFE500" />
              <rect x="9" y="28" width="26" height="4" rx="2" fill="#DA291C" />
              <rect x="20" y="15" width="4" height="13" rx="1" fill="#FFE500" />
            </svg>
            <div className="hb-login-logo-title">
              {lang === 'en' ? 'Engineer Portal' : '\u0c8eಂಜಿನಿಯರ್ ಪೋರ್ಟಲ್'}
            </div>
            <div className="hb-login-logo-sub">
              {lang === 'en' ? 'BBMP Field Engineer Access' : 'ಬಿಬಿಎಂಪಿ ಕ್ಷೇತ್ರ ಎಂಜಿನಿಯರ್'}
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="hb-field">
              <label className="hb-label">
                {lang === 'en' ? 'Employee ID' : 'ಉದ್ಯೋಗಿ ಆಇಡಿ'}
              </label>
              <input className="hb-input" type="text" placeholder="e.g. eng001"
                value={empId} onChange={e => { setEmpId(e.target.value); setErr(null) }}
                autoComplete="username" required />
            </div>
            <div className="hb-field">
              <label className="hb-label">
                {lang === 'en' ? 'PIN' : 'ಪಿನ್'}
              </label>
              <input className="hb-input" type="password" placeholder="4-digit PIN"
                value={pin} onChange={e => { setPin(e.target.value); setErr(null) }}
                maxLength={8} autoComplete="current-password" required />
            </div>

            {err && (
              <div style={{ background: 'rgba(218,41,28,0.12)', border: '1px solid rgba(218,41,28,0.3)',
                borderRadius: 8, padding: '0.6rem 0.9rem', color: '#f87171',
                fontSize: '0.85rem', marginBottom: '0.9rem' }}>
                {err}
              </div>
            )}

            <button className="hb-btn-primary" type="submit" disabled={busy}
              style={{ width: '100%', justifyContent: 'center' }}>
              {busy
                ? <><span style={{ width:16,height:16,border:'2px solid #090608',borderTopColor:'transparent',borderRadius:'50%',display:'inline-block',animation:'hb-spin 0.7s linear infinite' }}/>&nbsp;Logging in&hellip;</>
                : (lang === 'en' ? 'Login' : 'ಲಾಗಿನ್')}
            </button>
          </form>

          {/* Demo credentials helper */}
          <div style={{ marginTop: '1.4rem', borderTop: '1px solid rgba(255,229,0,0.1)', paddingTop: '1rem' }}>
            <p style={{ fontSize: '0.72rem', color: 'rgba(255,247,232,0.35)', marginBottom: '0.55rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Demo credentials
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {DEMO_CREDS.map(c => (
                <button key={c.id} onClick={() => quickLogin(c)}
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,229,0,0.12)',
                    borderRadius: 8, padding: '0.45rem 0.8rem', cursor: 'pointer', textAlign: 'left',
                    color: 'rgba(255,247,232,0.65)', fontSize: '0.8rem', fontFamily: 'inherit',
                    transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,229,0,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                  <span style={{ color: '#FFE500', fontWeight: 700 }}>{c.id}</span>
                  &nbsp;/&nbsp;PIN: {c.pin}&nbsp;&nbsp;
                  <span style={{ color: 'rgba(255,247,232,0.4)' }}>{c.name} &bull; {c.ward}</span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: '1.2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button className="hb-btn-ghost" style={{ fontSize: '0.75rem', padding: '0.2rem 0.65rem' }}
              onClick={() => setLang(l => l === 'en' ? 'kn' : 'en')}>
              {lang === 'en' ? '\u0c95\u0ca8\u0ccd\u0ca8\u0ca1' : 'EN'}
            </button>
            <button onClick={() => navigate('/')}
              style={{ background: 'none', border: 'none', color: 'rgba(255,247,232,0.4)', fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit' }}>
              &#8592; Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
