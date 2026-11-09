import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin, setRoleSession } from './api/client'
import './hb-pages.css'

const DEMO_CREDS = [
  { id: 'admin001', pin: '9999', name: 'Commissioner BBMP',       dept: 'BBMP HQ' },
  { id: 'admin002', pin: '8888', name: 'Dy. Commissioner Roads',  dept: 'Roads & Infra' },
  { id: 'admin003', pin: '7777', name: 'Finance Officer',         dept: 'Finance & Budget' },
]

export default function AdminLoginPage() {
  const navigate        = useNavigate()
  const [lang, setLang]   = useState('en')
  const [empId, setEmpId] = useState('')
  const [pin,   setPin]   = useState('')
  const [err,   setErr]   = useState(null)
  const [busy,  setBusy]  = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setErr(null); setBusy(true)
    try {
      const res = await adminLogin(empId.trim(), pin.trim())
      setRoleSession({ ...res.data, loginType: 'admin' })
      navigate('/admin-dashboard')
    } catch (ex) {
      setErr(ex?.response?.data?.detail || 'Login failed. Check your credentials.')
    } finally { setBusy(false) }
  }

  return (
    <div className="hb-page">
      <div className="hb-flag-stripe" />
      <div className="hb-login-wrap">
        <div className="hb-login-card hb-anim-in">
          <div className="hb-login-logo">
            {/* Government pillar icon */}
            <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="21" stroke="#FFE500" strokeWidth="1.5" fill="rgba(255,229,0,0.06)" />
              <rect x="9" y="30" width="26" height="3" rx="1" fill="#FFE500" />
              <rect x="12" y="17" width="20" height="13" rx="1" fill="rgba(255,229,0,0.15)" stroke="#FFE500" strokeWidth="1" />
              {[14,18,22,26,30].map(x => (
                <rect key={x} x={x} y="17" width="2" height="13" fill="#DA291C" opacity="0.7" />
              ))}
              <path d="M 11 17 L 22 10 L 33 17 Z" fill="#FFE500" />
            </svg>
            <div className="hb-login-logo-title">
              {lang === 'en' ? 'Admin Portal' : '\u0c86\u0ca1\u0cb3\u0cbf\u0ca4 \u0caa\u0ccb\u0cb0\u0ccd\u0c9f\u0cb2\u0ccd'}
            </div>
            <div className="hb-login-logo-sub">
              {lang === 'en' ? 'Government Administration Access' : '\u0cb8\u0cb0\u0ccd\u0c95\u0cbe\u0cb0\u0cbf \u0caa\u0ccd\u0cb0\u0cb5\u0cc7\u0cb6'}
            </div>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="hb-field">
              <label className="hb-label">
                {lang === 'en' ? 'Employee ID' : '\u0c89\u0ca6\u0ccd\u0caf\u0ccb\u0c97\u0cbf \u0c86\u0c87\u0ca1\u0cbf'}
              </label>
              <input className="hb-input" type="text" placeholder="e.g. admin001"
                value={empId} onChange={e => { setEmpId(e.target.value); setErr(null) }}
                autoComplete="username" required />
            </div>
            <div className="hb-field">
              <label className="hb-label">{lang === 'en' ? 'PIN' : '\u0caa\u0cbf\u0ca8\u0ccd'}</label>
              <input className="hb-input" type="password" placeholder="4-digit PIN"
                value={pin} onChange={e => { setPin(e.target.value); setErr(null) }}
                maxLength={8} autoComplete="current-password" required />
            </div>

            {err && (
              <div style={{ background: 'rgba(218,41,28,0.12)', border: '1px solid rgba(218,41,28,0.3)',
                borderRadius: 8, padding: '0.6rem 0.9rem', color: '#f87171',
                fontSize: '0.85rem', marginBottom: '0.9rem' }}>{err}</div>
            )}

            <button className="hb-btn-primary" type="submit" disabled={busy}
              style={{ width: '100%', justifyContent: 'center' }}>
              {busy
                ? <><span style={{ width:16,height:16,border:'2px solid #090608',borderTopColor:'transparent',borderRadius:'50%',display:'inline-block',animation:'hb-spin 0.7s linear infinite' }}/>&nbsp;Logging in&hellip;</>
                : (lang === 'en' ? 'Login' : '\u0cb2\u0cbe\u0c97\u0cbf\u0ca8\u0ccd')}
            </button>
          </form>

          <div style={{ marginTop: '1.4rem', borderTop: '1px solid rgba(255,229,0,0.1)', paddingTop: '1rem' }}>
            <p style={{ fontSize: '0.72rem', color: 'rgba(255,247,232,0.35)', marginBottom: '0.55rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Demo credentials
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {DEMO_CREDS.map(c => (
                <button key={c.id} onClick={() => { setEmpId(c.id); setPin(c.pin) }}
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,229,0,0.12)',
                    borderRadius: 8, padding: '0.45rem 0.8rem', cursor: 'pointer', textAlign: 'left',
                    color: 'rgba(255,247,232,0.65)', fontSize: '0.8rem', fontFamily: 'inherit',
                    transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,229,0,0.06)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                  <span style={{ color: '#FFE500', fontWeight: 700 }}>{c.id}</span>
                  &nbsp;/&nbsp;PIN: {c.pin}&nbsp;&nbsp;
                  <span style={{ color: 'rgba(255,247,232,0.4)' }}>{c.name} &bull; {c.dept}</span>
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
