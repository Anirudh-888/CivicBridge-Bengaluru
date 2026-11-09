import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import * as mapData from './bengaluruMapData'
import './hb-pages.css'

// Deterministic ward metrics seeded from ward name
function wardSeed(name) { return [...name].reduce((a, c) => a + c.charCodeAt(0), 0) }
function wardMetrics(name) {
  const s    = wardSeed(name)
  const open = (s % 28) + 2
  const res  = (s % 60) + 20
  const score= Math.round(((100 - open * 1.5) + res * 0.4) / 2)
  const cats  = ['Pothole','Garbage','Street Light','Water','Drainage']
  return { open, resolved: res, score: Math.min(98, Math.max(35, score)), topIssue: cats[s % 5] }
}

// 20 representative wards for the summary table (avoid rendering all 243 rows)
const SAMPLE_WARDS = [
  'Malleswaram','Koramangala','Indiranagar','Jayanagar','Basavanagudi',
  'Yelahanka','Whitefield','Hebbal','HSR Layout','Rajajinagar',
  'Shivajinagar','Domlur','Banashankari','Vijayanagar','Marathahalli',
  'Bellandur','Electronic City','BTM Layout','JP Nagar','RT Nagar',
]

// Recent reports mock data
const RECENT = [
  { ward:'Indiranagar',    cat:'Pothole',     title:'Large crater at 5th Cross near church',   age:'2h',  status:'submitted' },
  { ward:'Koramangala',    cat:'Garbage',     title:'Overflowing bin at 4th Block junction',   age:'4h',  status:'assigned' },
  { ward:'Jayanagar',      cat:'Street Light','title':'3 consecutive lights out on 9th Main',  age:'6h',  status:'in_progress' },
  { ward:'Yelahanka',      cat:'Water Supply','title':'No water supply for 2 days in sector C', age:'8h',  status:'assigned' },
  { ward:'Whitefield',     cat:'Drainage',    title:'Storm drain blocked causing flooding',    age:'12h', status:'submitted' },
  { ward:'Malleswaram',    cat:'Pothole',     title:'Pothole at 8th Cross bus stop',           age:'1d',  status:'resolved' },
  { ward:'Basavanagudi',   cat:'Garbage',     title:'Illegal dumping near Bull Temple Road',   age:'1d',  status:'in_progress' },
  { ward:'Hebbal',         cat:'Road Damage', title:'Footpath collapsed on Outer Ring Road',   age:'2d',  status:'resolved' },
]

const STATUS_COLORS = {
  submitted:   'hb-badge-red',
  assigned:    'hb-badge-yellow',
  in_progress: 'hb-badge-yellow',
  resolved:    'hb-badge-green',
}
const STATUS_LABELS = {
  submitted:   'Submitted',
  assigned:    'Assigned',
  in_progress: 'In Progress',
  resolved:    'Resolved',
}

function ScoreBar({ score }) {
  const color = score >= 75 ? '#4ade80' : score >= 50 ? '#FFE500' : '#DA291C'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <div style={{ flex: 1, height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3 }}>
        <div style={{ width: score + '%', height: '100%', background: color, borderRadius: 3,
          boxShadow: `0 0 6px ${color}55`, transition: 'width 0.6s ease' }} />
      </div>
      <span style={{ fontSize: '0.75rem', color, fontWeight: 700, minWidth: 28 }}>{score}</span>
    </div>
  )
}

export default function ExploreMapPage() {
  const navigate  = useNavigate()
  const [search, setSearch]   = useState('')
  const [sortBy, setSortBy]   = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [tab, setTab]         = useState('overview')

  const CITY_OUTLINE = mapData.CITY_OUTLINE || mapData.BASE_PATH || ''
  const W = mapData.MAP_VIEW_WIDTH  || 760
  const H = mapData.MAP_VIEW_HEIGHT || 720

  // Citywide totals
  const totals = useMemo(() => {
    const all = SAMPLE_WARDS.map(w => wardMetrics(w))
    return {
      open:     all.reduce((a, m) => a + m.open, 0),
      resolved: all.reduce((a, m) => a + m.resolved, 0),
      score:    Math.round(all.reduce((a, m) => a + m.score, 0) / all.length),
    }
  }, [])

  const filtered = useMemo(() => {
    let list = SAMPLE_WARDS.map(w => ({ name: w, ...wardMetrics(w) }))
    if (search) list = list.filter(w => w.name.toLowerCase().includes(search.toLowerCase()))
    list.sort((a, b) => {
      const av = sortBy === 'name' ? a.name : sortBy === 'score' ? a.score : sortBy === 'open' ? a.open : a.resolved
      const bv = sortBy === 'name' ? b.name : sortBy === 'score' ? b.score : sortBy === 'open' ? b.open : b.resolved
      return sortDir === 'asc'
        ? (typeof av === 'string' ? av.localeCompare(bv) : av - bv)
        : (typeof av === 'string' ? bv.localeCompare(av) : bv - av)
    })
    return list
  }, [search, sortBy, sortDir])

  function toggleSort(key) {
    if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortBy(key); setSortDir('asc') }
  }

  const SortHdr = ({ k, label }) => (
    <th onClick={() => toggleSort(k)} style={{ cursor: 'pointer', userSelect: 'none',
      color: sortBy === k ? '#FFE500' : 'rgba(255,247,232,0.5)',
      paddingBottom: '0.5rem', fontSize: '0.75rem', fontWeight: 600, textAlign: k === 'name' ? 'left' : 'center', letterSpacing: '0.5px' }}>
      {label} {sortBy === k ? (sortDir === 'asc' ? '\u2191' : '\u2193') : ''}
    </th>
  )

  return (
    <div className="hb-page">
      <header className="hb-page-header">
        <button className="hb-back-btn" onClick={() => navigate('/')}>&#8592; Home</button>
        <span className="hb-page-title">Explore Bengaluru</span>
        <button className="hb-btn-primary" style={{ marginLeft: 'auto', fontSize: '0.82rem', padding: '0.4rem 1rem' }}
          onClick={() => navigate('/report')}>
          + Report Issue
        </button>
      </header>

      <div style={{ maxWidth: 1040, margin: '0 auto', padding: '1.5rem 1.25rem' }}>

        {/* City metrics row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Open Issues',    value: totals.open,     note: 'Across 20 wards' },
            { label: 'Resolved',       value: totals.resolved, note: 'Last 30 days'    },
            { label: 'Civic Score',    value: totals.score,    note: 'City average'    },
            { label: 'Active Wards',   value: 243,             note: 'BBMP wards'      },
          ].map(m => (
            <div key={m.label} className="hb-card hb-glow-gold">
              <div className="hb-metric">
                <span className="hb-metric-value">{m.value}</span>
                <span className="hb-metric-label">{m.label}</span>
                <span style={{ fontSize: '0.68rem', color: 'rgba(255,247,232,0.3)' }}>{m.note}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0', borderBottom: '1px solid rgba(255,229,0,0.12)', marginBottom: '1.25rem' }}>
          {['overview','map','recent'].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '0.5rem 1.1rem', fontSize: '0.85rem', fontWeight: tab === t ? 700 : 400,
              color: tab === t ? '#FFE500' : 'rgba(255,247,232,0.45)',
              borderBottom: tab === t ? '2px solid #FFE500' : '2px solid transparent',
              textTransform: 'capitalize',
            }}>
              {t === 'overview' ? 'Ward Stats' : t === 'map' ? 'City Map' : 'Recent Reports'}
            </button>
          ))}
        </div>

        {/* ── Tab: Ward Stats ── */}
        {tab === 'overview' && (
          <div className="hb-card">
            <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <input className="hb-input" style={{ flex: 1, minWidth: 180, maxWidth: 280 }}
                placeholder="Search ward\u2026" value={search} onChange={e => setSearch(e.target.value)} />
              <span style={{ fontSize: '0.78rem', color: 'rgba(255,247,232,0.4)' }}>{filtered.length} wards</span>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,229,0,0.12)' }}>
                    <SortHdr k="name"     label="WARD NAME" />
                    <SortHdr k="open"     label="OPEN" />
                    <SortHdr k="resolved" label="RESOLVED" />
                    <SortHdr k="score"    label="CIVIC SCORE" />
                    <th style={{ fontSize: '0.75rem', color: 'rgba(255,247,232,0.5)', paddingBottom: '0.5rem', fontWeight: 600, letterSpacing: '0.5px' }}>TOP ISSUE</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(w => (
                    <tr key={w.name} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '0.65rem 0.4rem 0.65rem 0', fontSize: '0.88rem', color: '#fff7e8' }}>{w.name}</td>
                      <td style={{ textAlign: 'center', fontSize: '0.88rem',
                        color: w.open > 20 ? '#DA291C' : w.open > 10 ? '#FFE500' : '#4ade80' }}>{w.open}</td>
                      <td style={{ textAlign: 'center', fontSize: '0.88rem', color: 'rgba(255,247,232,0.65)' }}>{w.resolved}</td>
                      <td style={{ padding: '0.65rem 1rem', minWidth: 120 }}><ScoreBar score={w.score} /></td>
                      <td style={{ fontSize: '0.78rem', color: 'rgba(255,247,232,0.55)' }}>{w.topIssue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Tab: City Map ── */}
        {tab === 'map' && (
          <div className="hb-card" style={{ textAlign: 'center' }}>
            <p className="hb-section-label" style={{ textAlign: 'left' }}>Bengaluru City Boundary</p>
            <div style={{ background: 'rgba(0,0,0,0.4)', borderRadius: 10, padding: '1rem', overflow: 'hidden' }}>
              <svg viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg"
                style={{ width: '100%', maxHeight: '60vh', display: 'block', margin: '0 auto' }}
                aria-label="Bengaluru city boundary map">
                <defs>
                  <filter id="mapGlowEx" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="3" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                  <radialGradient id="mapFillEx" cx="50%" cy="50%" r="55%">
                    <stop offset="0%" stopColor="#1a4d28" />
                    <stop offset="100%" stopColor="#0a2212" />
                  </radialGradient>
                </defs>
                <path d={CITY_OUTLINE} fill="url(#mapFillEx)" stroke="#FFE500" strokeWidth="1.5"
                  filter="url(#mapGlowEx)" />
                {/* Issue hotspot beacons */}
                {[
                  { cx: 370, cy: 340, r: 8, color: '#DA291C', label: 'Indiranagar' },
                  { cx: 390, cy: 420, r: 6, color: '#FFE500', label: 'Koramangala' },
                  { cx: 310, cy: 420, r: 7, color: '#DA291C', label: 'Jayanagar' },
                  { cx: 320, cy: 280, r: 5, color: '#4ade80', label: 'Malleswaram' },
                  { cx: 470, cy: 390, r: 6, color: '#FFE500', label: 'Whitefield' },
                  { cx: 340, cy: 200, r: 5, color: '#4ade80', label: 'Yelahanka' },
                  { cx: 270, cy: 360, r: 6, color: '#DA291C', label: 'Rajajinagar' },
                  { cx: 430, cy: 470, r: 5, color: '#FFE500', label: 'Bellandur' },
                ].map(pt => (
                  <g key={pt.label}>
                    <circle cx={pt.cx} cy={pt.cy} r={pt.r + 6} fill={pt.color} opacity="0.18"
                      style={{ animation: 'hb-pulse2 2s ease-in-out infinite' }} />
                    <circle cx={pt.cx} cy={pt.cy} r={pt.r} fill={pt.color} opacity="0.85" />
                    <text x={pt.cx + pt.r + 4} y={pt.cy + 4} fontSize="10" fill="rgba(255,247,232,0.6)">{pt.label}</text>
                  </g>
                ))}
                {/* Legend */}
                <g transform={`translate(20, ${H - 60})`}>
                  {[['#DA291C','High issues'],['#FFE500','Medium'],['#4ade80','Low']].map(([c,l],i) => (
                    <g key={l} transform={`translate(${i * 105}, 0)`}>
                      <circle cx="6" cy="6" r="5" fill={c} opacity="0.85" />
                      <text x="15" y="10" fontSize="10" fill="rgba(255,247,232,0.5)">{l}</text>
                    </g>
                  ))}
                </g>
              </svg>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'rgba(255,247,232,0.35)', marginTop: '0.75rem' }}>
              Source: BBMP ward boundaries &mdash; DataMeet / KSRSAC
            </p>
            <style>{`@keyframes hb-pulse2 { 0%,100%{r:14} 50%{r:20} }`}</style>
          </div>
        )}

        {/* ── Tab: Recent Reports ── */}
        {tab === 'recent' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {RECENT.map((r, i) => (
              <div key={i} className="hb-card" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff7e8', marginBottom: '0.2rem' }}>{r.title}</p>
                  <p style={{ fontSize: '0.78rem', color: 'rgba(255,247,232,0.45)' }}>{r.ward} &bull; {r.cat} &bull; {r.age} ago</p>
                </div>
                <span className={`hb-badge ${STATUS_COLORS[r.status]}`}>{STATUS_LABELS[r.status]}</span>
              </div>
            ))}
            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              <button className="hb-btn-ghost" onClick={() => navigate('/report')}>+ Report an Issue</button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
