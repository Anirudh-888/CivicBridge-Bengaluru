import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import * as mapData from './bengaluruMapData'
import './LandingPage.css'
import vidhanaSoudhaImg from './assets/vidhana_soudha.png';
import heliriLogoImg from './assets/heliri_logo.png';

const COPY = {
  en: {
    tagline: 'Namma City. Nimma Voice. Namma Kelasa.',
    citizens: 'CITIZENS', citizenNote: 'Voice & Participate',
    engineers: 'ENGINEERS', engineerNote: 'Inspect & Resolve',
    promise: 'REPORT. SOLVE. BUILD.', together: 'TOGETHER.',
    report: 'Report an Issue', explore: 'Explore Bengaluru',
    nav: ['Home', 'Grievances', 'Grievance Status', 'Contact Us', 'Portal'],
    aria: 'Heliri Bengaluru civic engagement platform connecting citizens, engineers and government',
  },
  kn: {
    tagline: 'ನಿಮ್ಮ ನಗರ. ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ.',
    citizens: 'ನಾಗರಿಕರು', citizenNote: 'ವರದಿ ಮಾಡಿ ಪಾಲ್ಗೊಳ್ಳಿ',
    engineers: 'ಇಂಜಿನಿಯರ್‌ಗಳು', engineerNote: 'ಪರಿಶೀಲಿಸಿ ಪರಿಹರಿಸಿ',
    promise: 'ವರದಿ. ಪರಿಹಾರ. ಅಭಿವೃದ್ಧಿ.', together: 'ಒಟ್ಟಾಗಿ.',
    report: 'ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ', explore: 'ಬೆಂಗಳೂರು ಅನ್ವೇಷಿಸಿ',
    nav: ['ಮುಖಪುಟ', 'ದೂರುಗಳು', 'ದೂರಿನ ಸ್ಥಿತಿ', 'ಸಂಪರ್ಕಿಸಿ', 'ಪೋರ್ಟಲ್'],
    aria: 'ನಾಗರಿಕರು, ಇಂಜಿನಿಯರ್‌ಗಳು ಮತ್ತು ಆಡಳಿತವನ್ನು ಒಗ್ಗೂಡಿಸುವ ಹೇಳಿರಿ ಬೆಂಗಳೂರು',
  },
}

const rawBase = mapData.BASE_PATH || '';
const rawPieces = Array.isArray(mapData.PIECE_PATHS) ? mapData.PIECE_PATHS.join(' ') : '';
const FULL_BENGALURU_OUTLINE = `${rawBase} ${rawPieces}`.trim();

const rawBaseWards = mapData.BASE_WARDS || '';
const rawPieceWards = Array.isArray(mapData.PIECE_WARDS) ? mapData.PIECE_WARDS.join(' ') : '';
const FULL_BENGALURU_WARDS = `${rawBaseWards} ${rawPieceWards}`.trim();

function BrandMark() {
  return (
    <img 
      src={heliriLogoImg} 
      alt="Heliri Bengaluru Logo" 
      style={{ height: '72px', width: 'auto', objectFit: 'contain', filter: 'drop-shadow(0 0 10px rgba(255, 229, 0, 0.4))' }} 
    />
  )
}

function VidhanaSoudhaDepth() {
  return (
    <div className="hb-vs-image-wrap">
      <img
        src={vidhanaSoudhaImg}
        alt="Vidhana Soudha"
        className="hb-vs-asset"
      />
    </div>
  )
}

function RealBengaluru3DMap() {
  const beacons = [
    { cx: 345, cy: 195, color: '#fff3a1', delay: '1.2s' },
    { cx: 375, cy: 315, color: '#ffffff', delay: '1.4s' },
    { cx: 525, cy: 295, color: '#ffdf6b', delay: '1.6s' },
    { cx: 335, cy: 420, color: '#ffd25a', delay: '1.8s' },
  ]

  return (
    <g className="hb-map-3d-anim">
      <g transform="translate(330, 240) scale(0.98, 0.68)">
        <path
          d={FULL_BENGALURU_OUTLINE}
          transform="translate(12, 42)"
          fill="#000000"
          fillRule="evenodd"
          opacity="0.78"
          filter="url(#hb-slab-shadow-blur)"
        />
        <path
          d={FULL_BENGALURU_OUTLINE}
          transform="translate(0, 30)"
          fill="url(#hb-flag-side-dark)"
          fillRule="evenodd"
          stroke="#3d050a"
          strokeWidth="6"
          strokeLinejoin="round"
        />
        <path
          d={FULL_BENGALURU_OUTLINE}
          transform="translate(0, 20)"
          fill="url(#hb-flag-side-mid)"
          fillRule="evenodd"
          stroke="#6b0a14"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <path
          d={FULL_BENGALURU_OUTLINE}
          transform="translate(0, 10)"
          fill="url(#hb-flag-side-mid)"
          fillRule="evenodd"
          stroke="#9e1c24"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d={FULL_BENGALURU_OUTLINE}
          transform="translate(0, 3)"
          fill="none"
          stroke="#ffda66"
          strokeWidth="5"
          strokeLinejoin="round"
          opacity="0.85"
        />
        <path
          d={FULL_BENGALURU_OUTLINE}
          fill="url(#hb-karnataka-flag-surface)"
          fillRule="evenodd"
          stroke="none"
          filter="url(#hb-surface-glow)"
        />
        <path
          d={FULL_BENGALURU_WARDS}
          fill="none"
          stroke="#fff4b8"
          strokeWidth="1.15"
          opacity="0.48"
          strokeLinejoin="round"
        />
        {beacons.map((b, i) => (
          <g key={`beacon-${i}`} transform={`translate(${b.cx}, ${b.cy})`}>
            <circle r="16" fill="none" stroke={b.color} strokeWidth="2" className="hb-beacon-ripple" style={{ animationDelay: b.delay }} />
            <circle r="6" fill={b.color} stroke="#2b080c" strokeWidth="1.5" />
          </g>
        ))}
      </g>
    </g>
  )
}

function CivicConnectionArcs() {
  return (
    <g className="hb-arcs-anim" fill="none">
      <path
        d="M 310 380 Q 415 310 515 350"
        stroke="url(#hb-arc-grad-left)"
        strokeWidth="3"
        strokeDasharray="7 5"
        className="hb-flow-line"
      />
      <circle cx="515" cy="350" r="5" fill="#ffe47a" />
      <path
        d="M 885 350 Q 985 310 1090 380"
        stroke="url(#hb-arc-grad-right)"
        strokeWidth="3"
        strokeDasharray="7 5"
        className="hb-flow-line"
      />
      <circle cx="885" cy="350" r="5" fill="#ffe47a" />
    </g>
  )
}

function CitizensLeftGroup({ label, note }) {
  return (
    <g className="hb-citizens-anim">
      <g transform="translate(22, 82) scale(1.24)">
        <ellipse cx="135" cy="240" rx="155" ry="230" fill="url(#hb-white-glow)" className="hb-aura-bloom" />
        <ellipse cx="130" cy="405" rx="118" ry="18" fill="url(#hb-pedestal-glow)" stroke="#e5b84c" strokeWidth="1.2" opacity=".85" />
        <g transform="translate(18, 92)">
          <ellipse cx="44" cy="45" rx="16" ry="20" fill="#d8a77f" />
          <path d="M26 41c0-18 36-18 36 0c-5-5-13-8-18-8s-14 3-18 8z" fill="#ececec" />
          <circle cx="37" cy="45" r="3.6" fill="none" stroke="#251613" strokeWidth="1.3" />
          <circle cx="50" cy="45" r="3.6" fill="none" stroke="#251613" strokeWidth="1.3" />
          <line x1="41" y1="45" x2="46" y2="45" stroke="#251613" strokeWidth="1.3" />
          <path d="M12 78c6-16 22-22 32-22s26 6 32 22l6 215H6z" fill="#fcf9f2" />
          <path d="M16 76c8 18 20 52 23 214h15C49 138 37 92 30 70z" fill="#88151f" stroke="#e5b84c" strokeWidth="2" />
        </g>
        <g transform="translate(86, 28)">
          <ellipse cx="44" cy="42" rx="15" ry="19" fill="#c69268" />
          <path d="M26 40c1-18 36-18 36 0c-3-10-12-15-18-15s-15 5-18 15z" fill="#150e0c" />
          <circle cx="24" cy="42" r="6.5" fill="#ffffff" stroke="#e8bd4d" strokeWidth="1.5" />
          <circle cx="44" cy="41" r="2.6" fill="#a0141f" />
          <path d="M16 78c6-15 19-19 28-19s23 4 28 19l8 270H12z" fill="#9e1824" />
          <path d="M16 78c12 22 34 85 36 270h16C62 165 46 98 33 68z" fill="#e2ad38" stroke="#fff0aa" strokeWidth="2" />
        </g>
        <g transform="translate(152, 112)">
          <ellipse cx="40" cy="44" rx="15" ry="19" fill="#cc9b74" />
          <path d="M24 40c2-16 32-16 33 0c-2-6-10-10-17-10s-14 4-16 10z" fill="#1a1412" />
          <path d="M13 78c6-13 17-16 27-16s22 3 27 16l5 200H8z" fill="#20513c" />
          <line x1="18" y1="78" x2="62" y2="175" stroke="#71451b" strokeWidth="5.2" />
        </g>
        <g transform="translate(12, 412)">
          <rect width="236" height="68" rx="16" fill="#13070b" fillOpacity=".96" stroke="#e0b13d" strokeWidth="2.2" />
          <circle cx="34" cy="34" r="17" fill="#8f1520" stroke="#f0c650" strokeWidth="1.8" />
          <path d="M27 43c1-7 5-10 7-10s6 3 7 10" fill="none" stroke="#ffe794" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="34" cy="26" r="4.2" fill="#ffe794" />
          <text x="64" y="30" className="hb-badge-title-large">{label}</text>
          <text x="64" y="51" className="hb-badge-note-large">{note}</text>
        </g>
      </g>
    </g>
  )
}

function EngineersRightGroup({ label, note }) {
  return (
    <g className="hb-engineers-anim">
      <g transform="translate(1055, 82) scale(1.24)">
        <ellipse cx="135" cy="240" rx="155" ry="230" fill="url(#hb-white-glow)" className="hb-aura-bloom" />
        <ellipse cx="130" cy="405" rx="118" ry="18" fill="url(#hb-pedestal-glow)" stroke="#e5b84c" strokeWidth="1.2" opacity=".85" />
        <g transform="translate(22, 48)">
          <path d="M24 32c1-16 36-16 38 0h-38z" fill="#fec933" stroke="#ffea94" strokeWidth="1.6" />
          <rect x="18" y="31" width="50" height="5" rx="2.5" fill="#dfab1d" />
          <ellipse cx="44" cy="44" rx="14" ry="17" fill="#cd9b72" />
          <path d="M16 74c5-13 18-18 29-18s24 5 29 18l5 245H11z" fill="#18412e" />
          <path d="M20 76l15 243h20L72 76z" fill="#f47817" />
          <line x1="24" y1="135" x2="66" y2="135" stroke="#ffffff" strokeWidth="5.5" opacity=".95" />
          <line x1="26" y1="188" x2="64" y2="188" stroke="#ffffff" strokeWidth="5.5" opacity=".95" />
          <rect x="44" y="140" width="32" height="42" rx="3" fill="#0d1719" stroke="#5ee4bf" strokeWidth="2" />
        </g>
        <g transform="translate(102, 88)">
          <path d="M26 32c1-16 34-16 36 0h-36z" fill="#fbfbfb" stroke="#dedede" strokeWidth="1.6" />
          <rect x="21" y="31" width="46" height="5" rx="2.5" fill="#cfcfcf" />
          <ellipse cx="45" cy="44" rx="14" ry="17" fill="#b88159" />
          <path d="M18 74c5-12 17-17 28-17s23 5 28 12l4 200H13z" fill="#132920" />
          <path d="M22 76l12 198h22l12-198z" fill="#fca814" />
          <line x1="27" y1="126" x2="65" y2="126" stroke="#ffffff" strokeWidth="5" opacity=".95" />
          <rect x="10" y="125" width="13" height="58" rx="3" transform="rotate(-25 10 125)" fill="#78b4db" stroke="#ffffff" strokeWidth="1.4" />
        </g>
        <g transform="translate(12, 412)">
          <rect width="236" height="68" rx="16" fill="#13070b" fillOpacity=".96" stroke="#e0b13d" strokeWidth="2.2" />
          <circle cx="34" cy="34" r="17" fill="#1b4d32" stroke="#f0c650" strokeWidth="1.8" />
          <path d="M24 35c0-7 4-10 10-10s10 3 10 10h-20z" fill="#ffc73b" />
          <rect x="21" y="35" width="26" height="3.2" fill="#ffdf88" />
          <text x="64" y="30" className="hb-badge-title-large">{label}</text>
          <text x="64" y="51" className="hb-badge-note-large">{note}</text>
        </g>
      </g>
    </g>
  )
}

function MainCivicStage({ language }) {
  const t = COPY[language]

  return (
    <svg
      className="hb-map-svg"
      viewBox="0 0 1400 760"
      role="img"
      aria-label={t.aria}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <radialGradient id="hb-white-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".36" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity=".14" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hb-pedestal-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#e5b84c" stopOpacity=".42" />
          <stop offset="70%" stopColor="#7a1f18" stopOpacity=".3" />
          <stop offset="100%" stopColor="#13070b" stopOpacity=".85" />
        </radialGradient>
        <linearGradient id="hb-karnataka-flag-surface" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE500" />
          <stop offset="46%" stopColor="#FFD700" />
          <stop offset="50%" stopColor="#DA291C" />
          <stop offset="54%" stopColor="#C8102E" />
          <stop offset="100%" stopColor="#990000" />
        </linearGradient>
        <linearGradient id="hb-flag-side-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b88e12" />
          <stop offset="50%" stopColor="#8f1119" />
          <stop offset="100%" stopColor="#52060c" />
        </linearGradient>
        <linearGradient id="hb-flag-side-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6e5408" />
          <stop offset="50%" stopColor="#4c070c" />
          <stop offset="100%" stopColor="#260205" />
        </linearGradient>
        <linearGradient id="hb-arc-grad-left" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e5b84c" stopOpacity=".15" />
          <stop offset="100%" stopColor="#ffe680" stopOpacity=".9" />
        </linearGradient>
        <linearGradient id="hb-arc-grad-right" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffe680" stopOpacity=".9" />
          <stop offset="100%" stopColor="#e5b84c" stopOpacity=".15" />
        </linearGradient>
        <radialGradient id="hb-vs-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe994" stopOpacity=".7" />
          <stop offset="60%" stopColor="#d8a130" stopOpacity=".24" />
          <stop offset="100%" stopColor="#090608" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hb-vs-dome-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7cb" />
          <stop offset="65%" stopColor="#e5b84c" />
          <stop offset="100%" stopColor="#9e6e12" />
        </linearGradient>
        <filter id="hb-slab-shadow-blur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="16" />
        </filter>
        <filter id="hb-surface-glow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0" dy="-2" stdDeviation="3" floodColor="#ffea9f" floodOpacity="0.45" />
        </filter>
      </defs>

      <RealBengaluru3DMap />
      <CivicConnectionArcs />
      <CitizensLeftGroup label={t.citizens} note={t.citizenNote} />
      <EngineersRightGroup label={t.engineers} note={t.engineerNote} />
    </svg>
  )
}

function LanguageSwitch({ language, onChange }) {
  return (
    <div className="hb-language-switch" role="group" aria-label="Choose language">
      <button
        type="button"
        className={language === 'en' ? 'is-active' : ''}
        onClick={() => onChange('en')}
        aria-pressed={language === 'en'}
      >
        EN
      </button>
      <span aria-hidden="true" />
      <button
        type="button"
        className={language === 'kn' ? 'is-active' : ''}
        onClick={() => onChange('kn')}
        aria-pressed={language === 'kn'}
      >
        ಕನ್ನಡ
      </button>
    </div>
  )
}

function FloatingNavigation({ language }) {
  const labels = COPY[language].nav
  const destinations = ['/', '/report', '/map', '/contact', '/login']
  return (
    <nav className="hb-floating-nav" aria-label="Main navigation">
      {destinations.map((to, index) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `hb-nav-link${isActive ? ' is-active' : ''}`}
        >
          <span className="hb-nav-number">0{index + 1}</span>
          <span>{labels[index]}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const [language, setLanguage] = useState('en')
  const [started, setStarted] = useState(false)
  const t = COPY[language]

  useEffect(() => {
    setStarted(false)
    const timer = window.setTimeout(() => setStarted(true), 40)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div className={`heliri-landing${started ? ' is-loaded' : ''}`}>
      <div className="hb-background" aria-hidden="true">
        <div className="hb-red-light" />
        <div className="hb-gold-light" />
        <div className="hb-ribbon hb-ribbon-red" />
        <div className="hb-ribbon hb-ribbon-gold" />
      </div>

      <header className="hb-header">
        <NavLink className="hb-corner-brand" to="/" aria-label="Heliri Bengaluru home">
          <BrandMark />
          <span>
            <strong>Heliri Bengaluru</strong>
            <small lang="kn">ಹೇಳಿರಿ ಬೆಂಗಳೂರು</small>
          </span>
        </NavLink>
        <LanguageSwitch language={language} onChange={setLanguage} />
      </header>

      <main className="hb-main">
        <section className="hb-brand-reveal" aria-label="Heliri Bengaluru">
          <div className="hb-title-line">
            <span className="hb-title">HELIRI</span>
          </div>
          <h1 lang="kn">ಬೆಂಗಳೂರು</h1>
          <p>{t.tagline}</p>
        </section>

        <section className="hb-map-stage" aria-label="Bengaluru civic map showcase">
          <VidhanaSoudhaDepth />
          <MainCivicStage language={language} />
        </section>

        <section className="hb-actions" aria-label="Get started">
          <h2>
            {t.promise} <span>{t.together}</span>
          </h2>
          <div className="hb-cta-row">
            <button type="button" className="hb-cta hb-cta-primary" onClick={() => navigate('/report')}>
              <span className="hb-cta-icon" aria-hidden="true">✎</span>
              <span>{t.report}</span>
              <span className="hb-cta-arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" className="hb-cta hb-cta-secondary" onClick={() => navigate('/map')}>
              <span className="hb-cta-icon" aria-hidden="true">⌖</span>
              <span>{t.explore}</span>
              <span className="hb-cta-arrow" aria-hidden="true">→</span>
            </button>
            <button type="button" className="hb-cta hb-cta-portal" onClick={() => navigate('/login')}>
              <span className="hb-cta-icon" aria-hidden="true">⊞</span>
              <span>{language === 'kn' ? 'ಪೋರ್ಟಲ್' : 'Portal Access'}</span>
              <span className="hb-cta-arrow" aria-hidden="true">→</span>
            </button>
          </div>
        </section>
      </main>

      <FloatingNavigation language={language} />
      <footer className="hb-map-credit">
        Bengaluru Geographic Representation · 2022 BBMP 243-Ward Spatial Reference
      </footer>
    </div>
  )
}