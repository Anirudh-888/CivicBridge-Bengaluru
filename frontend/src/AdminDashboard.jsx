import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getRoleSession, clearRoleSession, authLogout,
  adminFetchReports, adminUpdateReportStatus,
  adminFetchMatRequests, adminUpdateMatReqStatus,
  adminFetchAllocations, adminCreateAllocation,
} from './api/client'
import './hb-pages.css'

const STATUS_BADGE = {
  SUBMITTED:'hb-badge-red', VERIFIED:'hb-badge-yellow', ASSIGNED:'hb-badge-yellow',
  IN_PROGRESS:'hb-badge-blue', RESOLVED:'hb-badge-green',
}
const MAT_BADGE  = { PENDING:'hb-badge-yellow', APPROVED:'hb-badge-green', REJECTED:'hb-badge-red' }
const ALL_STATUSES = ['SUBMITTED','VERIFIED','ASSIGNED','IN_PROGRESS','RESOLVED']
const CATEGORIES   = ['POTHOLE','GARBAGE','STREETLIGHT','WATER_LEAKAGE','DRAINAGE','FLOODING','INFRASTRUCTURE','OTHER']

function useSession() {
  const navigate = useNavigate()
  const [sess, setSess] = useState(null)
  useEffect(() => {
    const s = getRoleSession()
    if (!s || s.loginType !== 'admin') { navigate('/admin-login'); return }
    setSess(s)
  }, [])
  return sess
}

function Spinner() {
  return <span style={{ display:'inline-block', width:16, height:16, border:'2px solid rgba(255,229,0,0.2)',
    borderTopColor:'#FFE500', borderRadius:'50%', animation:'hb-spin 0.7s linear infinite' }} />
}

// ── Reports tab ────────────────────────────────────────────────────────────────
function ReportsTab({ lang }) {
  const [reports,   setReports]   = useState([])
  const [loading,   setLoading]   = useState(true)
  const [err,       setErr]       = useState(null)
  const [filterS,   setFilterS]   = useState('')
  const [filterW,   setFilterW]   = useState('')
  const [updId,     setUpdId]     = useState(null)
  const [toast,     setToast]     = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setErr(null)
    try {
      const params = { limit: 100 }
      if (filterS) params.progress_status = filterS
      if (filterW) params.ward = filterW
      const res = await adminFetchReports(params)
      setReports(res.data)
    } catch { setErr('Could not load reports.') }
    finally { setLoading(false) }
  }, [filterS, filterW])

  useEffect(() => { load() }, [load])

  async function changeStatus(id, newS) {
    setUpdId(id)
    try {
      await adminUpdateReportStatus(id, newS)
      setReports(p => p.map(r => r.id === id ? { ...r, progress_status: newS } : r))
      setToast(`Updated to ${newS.replace('_',' ')}`)
      setTimeout(() => setToast(null), 2200)
    } catch { setToast('Update failed.') }
    finally { setUpdId(null) }
  }

  return (
    <div>
      <div style={{ display:'flex', gap:'0.6rem', marginBottom:'1rem', flexWrap:'wrap', alignItems:'center' }}>
        <select className="hb-select" style={{ maxWidth:170 }} value={filterS} onChange={e => setFilterS(e.target.value)}>
          <option value="">All statuses</option>
          {ALL_STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
        </select>
        <input className="hb-input" style={{ maxWidth:200 }} placeholder="Filter by ward..."
          value={filterW} onChange={e => setFilterW(e.target.value)} />
        <span style={{ fontSize:'0.78rem', color:'rgba(255,247,232,0.4)' }}>{reports.length} reports</span>
      </div>

      {toast && (
        <div style={{ background:'rgba(255,229,0,0.1)', border:'1px solid rgba(255,229,0,0.3)',
          borderRadius:8, padding:'0.5rem 1rem', marginBottom:'0.85rem',
          color:'#FFE500', fontSize:'0.84rem', animation:'hb-fadeIn 0.3s ease' }}>{toast}</div>
      )}

      {loading && <div style={{ textAlign:'center', padding:'2rem', color:'rgba(255,247,232,0.4)' }}><Spinner /></div>}
      {err     && <div style={{ color:'#f87171', padding:'1rem' }}>{err}</div>}

      {!loading && !err && (
        <div style={{ overflowX:'auto' }}>
          <table className="hb-table">
            <thead>
              <tr>
                <th>ID / REF</th>
                <th>Category</th>
                <th>Title</th>
                <th>Ward</th>
                <th>&#9650;</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map(r => (
                <tr key={r.id}>
                  <td style={{ color:'rgba(255,247,232,0.4)', fontSize:'0.75rem' }}>
                    #{r.tracking_ref || r.id}
                  </td>
                  <td><span style={{ fontSize:'0.78rem' }}>{r.category?.replace('_',' ')}</span></td>
                  <td style={{ maxWidth:200 }}>
                    <p style={{ fontSize:'0.85rem', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', maxWidth:200 }}>
                      {r.title}
                    </p>
                  </td>
                  <td style={{ fontSize:'0.8rem', color:'rgba(255,247,232,0.55)' }}>{r.ward || '--'}</td>
                  <td style={{ color:'#FFE500', fontSize:'0.82rem' }}>{r.upvote_count}</td>
                  <td>
                    <span className={`hb-badge ${STATUS_BADGE[r.progress_status]||'hb-badge-muted'}`}>
                      {r.progress_status?.replace('_',' ')}
                    </span>
                  </td>
                  <td>
                    <select
                      style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,229,0,0.18)',
                        borderRadius:6, color:'#fff7e8', fontSize:'0.78rem', padding:'0.22rem 0.4rem',
                        cursor:'pointer', fontFamily:'inherit' }}
                      value={r.progress_status}
                      onChange={e => changeStatus(r.id, e.target.value)}
                      disabled={updId === r.id}>
                      {ALL_STATUSES.map(s => <option key={s} value={s}>{s.replace('_',' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Material requests tab ──────────────────────────────────────────────────────
function MaterialTab({ lang }) {
  const [reqs,    setReqs]    = useState([])
  const [loading, setLoading] = useState(true)
  const [err,     setErr]     = useState(null)
  const [filter,  setFilter]  = useState('')
  const [toast,   setToast]   = useState(null)
  const [updId,   setUpdId]   = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setErr(null)
    try {
      const params = { limit: 100 }
      if (filter) params.req_status = filter
      const res = await adminFetchMatRequests(params)
      setReqs(res.data)
    } catch { setErr('Could not load material requests.') }
    finally { setLoading(false) }
  }, [filter])

  useEffect(() => { load() }, [load])

  async function approve(id) { await changeStatus(id, 'APPROVED') }
  async function reject(id)  { await changeStatus(id, 'REJECTED') }

  async function changeStatus(id, newS) {
    setUpdId(id)
    try {
      await adminUpdateMatReqStatus(id, newS)
      setReqs(p => p.map(r => r.id === id ? { ...r, status: newS } : r))
      setToast(`Request ${newS.toLowerCase()}`)
      setTimeout(() => setToast(null), 2200)
    } catch { setToast('Action failed.') }
    finally { setUpdId(null) }
  }

  const totCost = reqs.filter(r => r.status === 'APPROVED' && r.estimated_cost)
    .reduce((a, r) => a + r.estimated_cost, 0)

  return (
    <div>
      <div style={{ display:'flex', gap:'0.6rem', marginBottom:'1rem', flexWrap:'wrap', alignItems:'center' }}>
        <select className="hb-select" style={{ maxWidth:160 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {['PENDING','APPROVED','REJECTED'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        {totCost > 0 && (
          <span style={{ marginLeft:'auto', fontSize:'0.82rem', color:'#4ade80' }}>
            Approved total: &#8377;{totCost.toLocaleString('en-IN')}
          </span>
        )}
      </div>

      {toast && (
        <div style={{ background:'rgba(255,229,0,0.1)', border:'1px solid rgba(255,229,0,0.3)',
          borderRadius:8, padding:'0.5rem 1rem', marginBottom:'0.85rem',
          color:'#FFE500', fontSize:'0.84rem' }}>{toast}</div>
      )}

      {loading && <div style={{ textAlign:'center', padding:'2rem' }}><Spinner /></div>}
      {err     && <div style={{ color:'#f87171', padding:'1rem' }}>{err}</div>}

      {!loading && !err && reqs.length === 0 && (
        <div className="hb-card" style={{ textAlign:'center', color:'rgba(255,247,232,0.4)', padding:'2rem' }}>
          No material requests found.
        </div>
      )}

      {!loading && !err && reqs.map(r => (
        <div key={r.id} className="hb-card hb-anim-in" style={{ marginBottom:'0.75rem', display:'flex', gap:'1rem', flexWrap:'wrap', alignItems:'flex-start' }}>
          <div style={{ flex:1, minWidth:160 }}>
            <div style={{ display:'flex', gap:'0.45rem', alignItems:'center', marginBottom:'0.22rem', flexWrap:'wrap' }}>
              <span className={`hb-badge ${MAT_BADGE[r.status]||'hb-badge-muted'}`}>{r.status}</span>
              {r.estimated_cost && (
                <span style={{ fontSize:'0.78rem', color:'#FFE500' }}>&#8377;{r.estimated_cost.toLocaleString('en-IN')}</span>
              )}
            </div>
            <p style={{ fontWeight:600, fontSize:'0.9rem', color:'#fff7e8', marginBottom:'0.18rem' }}>
              {r.item_name}
            </p>
            <p style={{ fontSize:'0.78rem', color:'rgba(255,247,232,0.45)' }}>
              Qty: {r.quantity} {r.unit || ''} {r.vendor_name ? `\u2022 ${r.vendor_name}` : ''}
            </p>
            {r.notes && <p style={{ fontSize:'0.78rem', color:'rgba(255,247,232,0.4)', marginTop:'0.2rem' }}>{r.notes}</p>}
          </div>
          {r.status === 'PENDING' && (
            <div style={{ display:'flex', gap:'0.4rem', alignSelf:'center' }}>
              <button className="hb-btn-primary" style={{ fontSize:'0.78rem', padding:'0.32rem 0.9rem' }}
                onClick={() => approve(r.id)} disabled={updId === r.id}>
                {updId === r.id ? <Spinner /> : '&#10003; Approve'}
              </button>
              <button className="hb-btn-outline-red" style={{ fontSize:'0.78rem', padding:'0.32rem 0.9rem' }}
                onClick={() => reject(r.id)} disabled={updId === r.id}>
                &#10005; Reject
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Fund Allocation tab ────────────────────────────────────────────────────────
function FundTab({ sess, lang }) {
  const [allocs,  setAllocs]  = useState([])
  const [loading, setLoading] = useState(true)
  const [form,    setForm]    = useState({ ward:'', category:'', amount_inr:'', description:'' })
  const [busy,    setBusy]    = useState(false)
  const [toast,   setToast]   = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try { const res = await adminFetchAllocations(); setAllocs(res.data) }
    catch {}
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])

  async function allocate(e) {
    e.preventDefault()
    if (!form.ward || !form.amount_inr) return
    setBusy(true)
    try {
      await adminCreateAllocation({
        ward:         form.ward,
        category:     form.category || undefined,
        amount_inr:   parseFloat(form.amount_inr),
        description:  form.description || undefined,
        allocated_by: sess?.display_name || 'Admin',
      })
      setForm({ ward:'', category:'', amount_inr:'', description:'' })
      setToast('Fund allocation recorded.')
      setTimeout(() => setToast(null), 2200)
      load()
    } catch { setToast('Failed to record allocation.') }
    finally { setBusy(false) }
  }

  const totalAllocated = allocs.filter(a => a.status === 'ACTIVE')
    .reduce((s, a) => s + (a.amount_inr || 0), 0)

  return (
    <div>
      {/* New allocation form */}
      <div className="hb-card hb-card-gold" style={{ marginBottom:'1.25rem' }}>
        <p className="hb-section-label">Allocate Funds</p>
        <form onSubmit={allocate} noValidate>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'0 0.75rem' }}>
            <div className="hb-field">
              <label className="hb-label">Ward *</label>
              <input className="hb-input" value={form.ward} onChange={e => setForm(p=>({...p,ward:e.target.value}))}
                placeholder="Ward name" required />
            </div>
            <div className="hb-field">
              <label className="hb-label">Category</label>
              <select className="hb-select" value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))}>
                <option value="">All categories</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_',' ')}</option>)}
              </select>
            </div>
            <div className="hb-field">
              <label className="hb-label">Amount (&#8377;) *</label>
              <input className="hb-input" type="number" min="1" step="any" value={form.amount_inr}
                onChange={e => setForm(p=>({...p,amount_inr:e.target.value}))} placeholder="0.00" required />
            </div>
            <div className="hb-field">
              <label className="hb-label">Description</label>
              <input className="hb-input" value={form.description}
                onChange={e => setForm(p=>({...p,description:e.target.value}))} placeholder="Optional note" />
            </div>
          </div>
          <button className="hb-btn-primary" type="submit" disabled={busy || !form.ward || !form.amount_inr}>
            {busy ? <Spinner /> : '+ Allocate Funds'}
          </button>
        </form>
      </div>

      {toast && (
        <div style={{ background:'rgba(255,229,0,0.1)', border:'1px solid rgba(255,229,0,0.3)',
          borderRadius:8, padding:'0.5rem 1rem', marginBottom:'0.85rem',
          color:'#FFE500', fontSize:'0.84rem' }}>{toast}</div>
      )}

      {/* Summary */}
      <div style={{ display:'flex', gap:'0.8rem', marginBottom:'1rem', flexWrap:'wrap' }}>
        <div className="hb-card" style={{ padding:'0.9rem 1.1rem' }}>
          <div className="hb-metric">
            <span className="hb-metric-value" style={{ fontSize:'1.4rem' }}>
              &#8377;{totalAllocated.toLocaleString('en-IN')}
            </span>
            <span className="hb-metric-label">Total Allocated</span>
          </div>
        </div>
        <div className="hb-card" style={{ padding:'0.9rem 1.1rem' }}>
          <div className="hb-metric">
            <span className="hb-metric-value" style={{ fontSize:'1.4rem', color:'#4ade80' }}>
              {allocs.length}
            </span>
            <span className="hb-metric-label">Allocations</span>
          </div>
        </div>
      </div>

      {/* Allocations list */}
      {loading && <div style={{ textAlign:'center', padding:'2rem' }}><Spinner /></div>}
      {!loading && allocs.length === 0 && (
        <div className="hb-card" style={{ textAlign:'center', color:'rgba(255,247,232,0.4)', padding:'2rem' }}>
          No fund allocations yet. Use the form above to create one.
        </div>
      )}
      {!loading && allocs.map(a => (
        <div key={a.id} className="hb-card hb-anim-in" style={{ marginBottom:'0.7rem', display:'flex', gap:'1rem', alignItems:'center', flexWrap:'wrap' }}>
          <div style={{ flex:1, minWidth:160 }}>
            <p style={{ fontWeight:600, color:'#FFE500', fontSize:'0.9rem' }}>
              &#8377;{(a.amount_inr||0).toLocaleString('en-IN')}
            </p>
            <p style={{ fontSize:'0.8rem', color:'rgba(255,247,232,0.65)', marginTop:'0.15rem' }}>
              {a.ward} {a.category ? `\u2022 ${a.category.replace('_',' ')}` : ''}
            </p>
            {a.description && <p style={{ fontSize:'0.75rem', color:'rgba(255,247,232,0.4)', marginTop:'0.1rem' }}>{a.description}</p>}
          </div>
          <div style={{ textAlign:'right' }}>
            <span className="hb-badge hb-badge-green">{a.status}</span>
            <p style={{ fontSize:'0.72rem', color:'rgba(255,247,232,0.35)', marginTop:'0.25rem' }}>
              {new Date(a.created_at).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}
            </p>
            <p style={{ fontSize:'0.7rem', color:'rgba(255,247,232,0.3)' }}>by {a.allocated_by}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ── Admin Dashboard root ───────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate  = useNavigate()
  const sess      = useSession()
  const [lang, setLang] = useState('en')
  const [tab,  setTab]  = useState('reports')

  async function logout() {
    if (sess?.session_token) await authLogout(sess.session_token).catch(() => {})
    clearRoleSession()
    navigate('/admin-login')
  }

  if (!sess) return null

  const tabs = [
    { key:'reports',   label: lang==='en'?'Grievances':'\\u0ca6\\u0cc2\\u0cb0\\u0cc1\\u0c97\\u0cb3\\u0cc1' },
    { key:'materials', label: lang==='en'?'Material Requests':'\\u0cb8\\u0cbe\\u0cae\\u0c97\\u0ccd\\u0cb0\\u0cbf \\u0cb5\\u0cbf\\u0ca8\\u0c82\\u0ca4\\u0cbf\\u0c97\\u0cb3\\u0cc1' },
    { key:'funds',     label: lang==='en'?'Fund Allocation':'\\u0ca8\\u0cbf\\u0ca7\\u0cbf \\u0cb9\\u0c82\\u0c9a\\u0cbf\\u0c95\\u0cc6' },
  ]

  return (
    <div className="hb-page">
      <div className="hb-flag-stripe" />
      <header className="hb-page-header">
        {/* Government pillar icon */}
        <svg width="28" height="28" viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <circle cx="22" cy="22" r="21" stroke="#FFE500" strokeWidth="1.5" fill="rgba(255,229,0,0.07)" />
          <rect x="9" y="30" width="26" height="3" rx="1" fill="#FFE500" />
          <rect x="12" y="17" width="20" height="13" rx="1" fill="rgba(255,229,0,0.12)" stroke="#FFE500" strokeWidth="1" />
          {[14,18,22,26,30].map(x => (
            <rect key={x} x={x} y="17" width="2" height="13" fill="#DA291C" opacity="0.7" />
          ))}
          <path d="M 11 17 L 22 10 L 33 17 Z" fill="#FFE500" />
        </svg>
        <div>
          <span className="hb-page-title">{lang==='en'?'Admin Dashboard':'\\u0c86\\u0ca1\\u0cb3\\u0cbf\\u0ca4 \\u0ca1\\u0ccd\\u0caf\\u0cbe\\u0cb6\\u0ccd\\u0cac\\u0ccb\\u0cb0\\u0ccd\\u0ca1\\u0ccd'}</span>
          <p style={{ fontSize:'0.75rem', color:'rgba(255,247,232,0.45)', marginTop:1 }}>
            {sess.display_name} &bull; {sess.extra?.dept || 'Government'}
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

      <div style={{ maxWidth:1000, margin:'1.5rem auto', padding:'0 1.25rem' }}>
        <div className="hb-tabs" style={{ marginBottom:'1.2rem' }}>
          {tabs.map(t => (
            <button key={t.key} className={`hb-tab ${tab===t.key?'active':''}`} onClick={()=>setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'reports'   && <ReportsTab lang={lang} />}
        {tab === 'materials' && <MaterialTab lang={lang} />}
        {tab === 'funds'     && <FundTab sess={sess} lang={lang} />}
      </div>
    </div>
  )
}
