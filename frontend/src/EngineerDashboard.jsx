import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRoleSession, clearRoleSession, authLogout, fetchReports, adminUpdateReportStatus, submitMaterialRequest } from './api/client'
import './hb-pages.css'

const PROGRESS_STEPS = ['SUBMITTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED']
const NEXT_STATUS = { SUBMITTED:'VERIFIED', VERIFIED:'ASSIGNED', ASSIGNED:'IN_PROGRESS', IN_PROGRESS:'RESOLVED' }
const STATUS_BADGE = {
  SUBMITTED:   'hb-badge-red',
  VERIFIED:    'hb-badge-yellow',
  ASSIGNED:    'hb-badge-yellow',
  IN_PROGRESS: 'hb-badge-blue',
  RESOLVED:    'hb-badge-green',
}
const CAT_ICONS = { POTHOLE:'\uD83D\uDEA7', GARBAGE:'\uD83D\uDDD1', STREETLIGHT:'\uD83D\uDCA1',
  WATER_LEAKAGE:'\uD83D\uDCA7', DRAINAGE:'\uD83C\uDF0A', FLOODING:'\uD83C\uDF0A',
  INFRASTRUCTURE:'\uD83C\uDFD7', OTHER:'\uD83D\uDCCC' }

function useSession() {
  const navigate   = useNavigate()
  const [sess, setSess] = useState(null)
  useEffect(() => {
    const s = getRoleSession()
    if (!s || s.loginType !== 'engineer') { navigate('/engineer-login'); return }
    setSess(s)
  }, [])
  return sess
}

function Spinner() {
  return <span style={{ display:'inline-block', width:18, height:18, border:'2px solid rgba(255,229,0,0.2)',
    borderTopColor:'#FFE500', borderRadius:'50%', animation:'hb-spin 0.7s linear infinite' }} />
}

// ── Material request mini-form ────────────────────────────────────────────────
function MatReqForm({ reportId, onClose }) {
  const [form, setForm] = useState({ item_name:'', quantity:'1', unit:'', estimated_cost:'', vendor_name:'', notes:'' })
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [err,  setErr]  = useState(null)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setErr(null)
    try {
      await submitMaterialRequest({
        item_name:      form.item_name,
        quantity:       parseFloat(form.quantity) || 1,
        unit:           form.unit || undefined,
        estimated_cost: form.estimated_cost ? parseFloat(form.estimated_cost) : undefined,
        vendor_name:    form.vendor_name || undefined,
        notes:          form.notes || undefined,
        assignment_id:  reportId || undefined,
      })
      setDone(true)
      setTimeout(onClose, 1400)
    } catch { setErr('Failed to submit request.') }
    finally { setBusy(false) }
  }

  if (done) return (
    <div style={{ textAlign:'center', padding:'1.5rem 0', color:'#4ade80' }}>
      &#10003; Material request submitted
    </div>
  )

  return (
    <form onSubmit={submit} noValidate>
      <p className="hb-section-label">New Material Request</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 0.75rem' }}>
        <div className="hb-field" style={{ gridColumn:'1 / -1' }}>
          <label className="hb-label">Item Name *</label>
          <input className="hb-input" value={form.item_name} onChange={e => setForm(p=>({...p,item_name:e.target.value}))}
            placeholder="e.g. Bitumen bags, PVC pipes" required />
        </div>
        <div className="hb-field">
          <label className="hb-label">Quantity *</label>
          <input className="hb-input" type="number" min="0.1" step="any" value={form.quantity}
            onChange={e => setForm(p=>({...p,quantity:e.target.value}))} required />
        </div>
        <div className="hb-field">
          <label className="hb-label">Unit</label>
          <input className="hb-input" value={form.unit} onChange={e => setForm(p=>({...p,unit:e.target.value}))}
            placeholder="bags / m / units" />
        </div>
        <div className="hb-field">
          <label className="hb-label">Est. Cost (&#8377;)</label>
          <input className="hb-input" type="number" min="0" step="any" value={form.estimated_cost}
            onChange={e => setForm(p=>({...p,estimated_cost:e.target.value}))} placeholder="0.00" />
        </div>
        <div className="hb-field">
          <label className="hb-label">Vendor</label>
          <input className="hb-input" value={form.vendor_name} onChange={e => setForm(p=>({...p,vendor_name:e.target.value}))}
            placeholder="Vendor name (optional)" />
        </div>
        <div className="hb-field" style={{ gridColumn:'1 / -1' }}>
          <label className="hb-label">Notes</label>
          <textarea className="hb-textarea" rows={2} value={form.notes}
            onChange={e => setForm(p=>({...p,notes:e.target.value}))} placeholder="Specification or remarks" />
        </div>
      </div>
      {err && <p style={{ color:'#f87171', fontSize:'0.82rem', marginBottom:'0.6rem' }}>{err}</p>}
      <div style={{ display:'flex', gap:'0.6rem' }}>
        <button className="hb-btn-primary" type="submit" disabled={busy || !form.item_name}>
          {busy ? <Spinner /> : 'Submit Request'}
        </button>
        <button type="button" className="hb-btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </form>
  )
}

// ── Report card ────────────────────────────────────────────────────────────────
function ReportCard({ report, onStatusUpdate, lang }) {
  const [updating, setUpdating] = useState(false)
  const [showMat,  setShowMat]  = useState(false)
  const next = NEXT_STATUS[report.progress_status]

  async function advance() {
    if (!next) return
    setUpdating(true)
    await onStatusUpdate(report.id, next)
    setUpdating(false)
  }

  const cat = report.category?.replace('_',' ')
  const icon = CAT_ICONS[report.category] || '\uD83D\uDCCC'

  return (
    <div className="hb-card hb-anim-in" style={{ marginBottom:'0.85rem' }}>
      <div style={{ display:'flex', gap:'0.75rem', alignItems:'flex-start', flexWrap:'wrap' }}>
        <div style={{ fontSize:'1.4rem', lineHeight:1, flexShrink:0 }}>{icon}</div>
        <div style={{ flex:1, minWidth:180 }}>
          <div style={{ display:'flex', gap:'0.5rem', alignItems:'center', flexWrap:'wrap', marginBottom:'0.25rem' }}>
            <span className={`hb-badge ${STATUS_BADGE[report.progress_status] || 'hb-badge-muted'}`}>
              {report.progress_status?.replace('_',' ')}
            </span>
            {report.tracking_ref && (
              <span style={{ fontSize:'0.72rem', color:'rgba(255,247,232,0.4)' }}>#{report.tracking_ref}</span>
            )}
          </div>
          <p style={{ fontWeight:600, fontSize:'0.92rem', color:'#fff7e8', marginBottom:'0.2rem' }}>
            {report.title}
          </p>
          <p style={{ fontSize:'0.78rem', color:'rgba(255,247,232,0.45)' }}>
            {cat} {report.ward ? `\u2022 ${report.ward}` : ''} {report.address_text ? `\u2022 ${report.address_text}` : ''}
          </p>
          {report.description && (
            <p style={{ fontSize:'0.82rem', color:'rgba(255,247,232,0.55)', marginTop:'0.25rem' }}>
              {report.description.length > 120 ? report.description.slice(0,120)+'...' : report.description}
            </p>
          )}
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:'0.4rem', alignItems:'flex-end' }}>
          <span style={{ fontSize:'0.72rem', color:'rgba(255,247,232,0.35)' }}>
            {new Date(report.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}
          </span>
          {report.upvote_count > 0 && (
            <span style={{ fontSize:'0.75rem', color:'#FFE500' }}>&#9650; {report.upvote_count}</span>
          )}
        </div>
      </div>

      <hr className="hb-divider" style={{ margin:'0.75rem 0' }} />
      <div style={{ display:'flex', gap:'0.5rem', flexWrap:'wrap', alignItems:'center' }}>
        {next && (
          <button className="hb-btn-primary" style={{ fontSize:'0.8rem', padding:'0.38rem 1rem' }}
            onClick={advance} disabled={updating}>
            {updating ? <Spinner /> : `\u2192 Mark ${next.replace('_',' ')}`}
          </button>
        )}
        {report.progress_status === 'RESOLVED' && (
          <span style={{ fontSize:'0.82rem', color:'#4ade80' }}>&#10003; Resolved</span>
        )}
        <button
          className="hb-btn-ghost" style={{ fontSize:'0.78rem', padding:'0.3rem 0.8rem' }}
          onClick={() => setShowMat(v => !v)}>
          {showMat ? 'Cancel' : '+ Material Request'}
        </button>
      </div>

      {showMat && (
        <div style={{ marginTop:'0.85rem', borderTop:'1px solid rgba(255,229,0,0.1)', paddingTop:'0.85rem' }}>
          <MatReqForm reportId={report.id} onClose={() => setShowMat(false)} />
        </div>
      )}
    </div>
  )
}

// ── Dashboard ──────────────────────────────────────────────────────────────────
export default function EngineerDashboard() {
  const navigate   = useNavigate()
  const sess       = useSession()
  const [lang, setLang]       = useState('en')
  const [reports,  setReports]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [loadErr,  setLoadErr]  = useState(null)
  const [tab,      setTab]      = useState('assigned')
  const [updMsg,   setUpdMsg]   = useState(null)

  const load = useCallback(async () => {
    if (!sess) return
    setLoading(true); setLoadErr(null)
    try {
      const params = { limit: 80 }
      if (sess.extra?.ward) params.ward = sess.extra.ward
      const res = await fetchReports(params)
      setReports(res.data)
    } catch { setLoadErr('Could not load reports. Is the backend running?') }
    finally { setLoading(false) }
  }, [sess])

  useEffect(() => { load() }, [load])

  async function handleStatusUpdate(id, newStatus) {
    try {
      await adminUpdateReportStatus(id, newStatus)
      setReports(prev => prev.map(r => r.id === id ? { ...r, progress_status: newStatus } : r))
      setUpdMsg(`Status updated to ${newStatus.replace('_',' ')}`)
      setTimeout(() => setUpdMsg(null), 2500)
    } catch { setUpdMsg('Failed to update status.') }
  }

  async function logout() {
    if (sess?.session_token) await authLogout(sess.session_token).catch(() => {})
    clearRoleSession()
    navigate('/engineer-login')
  }

  const filtered = tab === 'all'
    ? reports
    : tab === 'assigned'
    ? reports.filter(r => ['ASSIGNED','IN_PROGRESS'].includes(r.progress_status))
    : reports.filter(r => r.progress_status === 'RESOLVED')

  const metrics = {
    open:     reports.filter(r => !['RESOLVED'].includes(r.progress_status)).length,
    assigned: reports.filter(r => ['ASSIGNED','IN_PROGRESS'].includes(r.progress_status)).length,
    resolved: reports.filter(r => r.progress_status === 'RESOLVED').length,
  }

  if (!sess) return null

  return (
    <div className="hb-page">
      <div className="hb-flag-stripe" />
      <header className="hb-page-header">
        {/* Engineer badge */}
        <svg width="28" height="28" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <circle cx="22" cy="22" r="21" stroke="#DA291C" strokeWidth="1.5" fill="rgba(218,41,28,0.1)" />
          <path d="M 10 28 A 12 12 0 0 1 34 28 Z" fill="#FFE500" />
          <rect x="9" y="28" width="26" height="4" rx="2" fill="#DA291C" />
          <rect x="20" y="15" width="4" height="13" rx="1" fill="#FFE500" />
        </svg>
        <div>
          <span className="hb-page-title">{lang==='en'?'Engineer Dashboard':'\\u0c8e\\u0c82\\u0c9c\\u0cbf\\u0ca8\\u0cbf\\u0caf\\u0cb0\\u0ccd \\u0ca1\\u0ccd\\u0caf\\u0cbe\\u0cb6\\u0ccd\\u0cac\\u0ccb\\u0cb0\\u0ccd\\u0ca1\\u0ccd'}</span>
          <p style={{ fontSize:'0.75rem', color:'rgba(255,247,232,0.45)', marginTop:1 }}>
            {sess.display_name} &bull; {sess.extra?.ward || 'All wards'}
          </p>
        </div>
        <div style={{ marginLeft:'auto', display:'flex', gap:'0.5rem', alignItems:'center' }}>
          <button className="hb-btn-ghost" style={{ fontSize:'0.75rem', padding:'0.2rem 0.6rem' }}
            onClick={() => setLang(l=>l==='en'?'kn':'en')}>
            {lang==='en'?'\\u0c95\\u0ca8\\u0ccd\\u0ca8\\u0ca1':'EN'}
          </button>
          <button className="hb-btn-outline-red" style={{ fontSize:'0.78rem', padding:'0.28rem 0.8rem' }}
            onClick={logout}>Logout</button>
        </div>
      </header>

      <div style={{ maxWidth:900, margin:'1.5rem auto', padding:'0 1.25rem' }}>

        {/* Metrics */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:'0.85rem', marginBottom:'1.5rem' }}>
          {[
            { label: lang==='en'?'Open Issues':'\\u0ca4\\u0cc6\\u0cb0\\u0cc6\\u0ca6 \\u0cb8\\u0cae\\u0cb8\\u0ccd\\u0caf\\u0cc6', value: metrics.open, color: '#DA291C' },
            { label: lang==='en'?'In My Queue':'\\u0ca8\\u0ca8\\u0ccd\\u0ca8 \\u0c95\\u0ccd\\u0caf\\u0cc2\\u0ca8\\u0cb2\\u0ccd\\u0cb2\\u0cbf', value: metrics.assigned, color: '#FFE500' },
            { label: lang==='en'?'Resolved':'\\u0caa\\u0cb0\\u0cbf\\u0cb9\\u0cbe\\u0cb0', value: metrics.resolved, color: '#4ade80' },
            { label: lang==='en'?'Total':'\\u0cae\\u0ccb\\u0ca4\\u0ccd', value: reports.length, color: 'rgba(255,247,232,0.6)' },
          ].map(m => (
            <div key={m.label} className="hb-card" style={{ padding:'1rem' }}>
              <div className="hb-metric">
                <span className="hb-metric-value" style={{ color: m.color, fontSize:'1.6rem' }}>{m.value}</span>
                <span className="hb-metric-label">{m.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Update message toast */}
        {updMsg && (
          <div style={{ background:'rgba(255,229,0,0.1)', border:'1px solid rgba(255,229,0,0.3)',
            borderRadius:8, padding:'0.55rem 1rem', marginBottom:'1rem',
            color:'#FFE500', fontSize:'0.85rem', animation:'hb-fadeIn 0.3s ease' }}>
            {updMsg}
          </div>
        )}

        {/* Tabs */}
        <div className="hb-tabs">
          {[
            { key:'assigned', label: lang==='en'?'My Queue':'\\u0ca8\\u0ca8\\u0ccd\\u0ca8 \\u0c95\\u0ccd\\u0caf\\u0cc2' },
            { key:'all',      label: lang==='en'?'All Reports':'\\u0c8e\\u0cb2\\u0ccd\\u0cb2 \\u0cb5\\u0cb0\\u0ca6\\u0cbf\\u0c97\\u0cb3\\u0cc1' },
            { key:'resolved', label: lang==='en'?'Resolved':'\\u0caa\\u0cb0\\u0cbf\\u0cb9\\u0cbe\\u0cb0' },
          ].map(t => (
            <button key={t.key} className={`hb-tab ${tab===t.key?'active':''}`} onClick={()=>setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {loading && (
          <div style={{ textAlign:'center', padding:'3rem', color:'rgba(255,247,232,0.4)' }}>
            <Spinner /><p style={{ marginTop:'0.75rem', fontSize:'0.88rem' }}>Loading reports&hellip;</p>
          </div>
        )}

        {!loading && loadErr && (
          <div className="hb-card" style={{ color:'#f87171', textAlign:'center' }}>
            {loadErr}
            <button className="hb-btn-ghost" style={{ marginTop:'0.75rem', display:'block', margin:'0.75rem auto 0' }}
              onClick={load}>Retry</button>
          </div>
        )}

        {!loading && !loadErr && filtered.length === 0 && (
          <div className="hb-card" style={{ textAlign:'center', color:'rgba(255,247,232,0.4)', padding:'2.5rem' }}>
            <p style={{ fontSize:'1.5rem', marginBottom:'0.4rem' }}>&#128269;</p>
            <p>{lang==='en'?'No reports in this category.':'\\u0c87\\u0cb2\\u0ccd\\u0cb2\\u0cbf \\u0caf\\u0cbe\\u0cb5\\u0cc1\\u0ca6\\u0cc7 \\u0cb5\\u0cb0\\u0ca6\\u0cbf \\u0caf\\u0cbf\\u0cb2\\u0ccd\\u0cb2.'}</p>
          </div>
        )}

        {!loading && !loadErr && filtered.map(r => (
          <ReportCard key={r.id} report={r} onStatusUpdate={handleStatusUpdate} lang={lang} />
        ))}
      </div>
    </div>
  )
}
