import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import './App.css'
import ReportPage from './ReportPage'
import LandingPage from './LandingPage.jsx'

function Placeholder({ name }) {
  return (
    <div className="page">
      <h2>{name}</h2>
      <p className="muted">This section will be implemented in an upcoming phase.</p>
    </div>
  )
}

/**
 * AppShell renders the persistent navbar and main content
 * for all routes EXCEPT the landing page ("/").
 * The landing page has its own full-screen layout with its own nav.
 */
function AppShell({ children }) {
  const location = useLocation()
  const isLanding = location.pathname === '/'

  if (isLanding) {
    return <>{children}</>
  }

  return (
    <>
      <header className="navbar">
        <div className="navbar-brand">Heliri <span>Bengaluru</span></div>
        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/report">Report Issue</NavLink>
          <NavLink to="/map">Map</NavLink>
          <NavLink to="/dashboard">Authority</NavLink>
          <NavLink to="/engineers">Engineers</NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
        </nav>
      </header>
      <main className="main-content">
        {children}
      </main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/map" element={<Placeholder name="Incident Map" />} />
          <Route path="/dashboard" element={<Placeholder name="Authority Dashboard" />} />
          <Route path="/engineers" element={<Placeholder name="Engineering Marketplace" />} />
          <Route path="/verification" element={<Placeholder name="Verification" />} />
          <Route path="/analytics" element={<Placeholder name="Analytics" />} />
          <Route path="/contact" element={<Placeholder name="Contact Us" />} />
          <Route path="/about" element={<Placeholder name="About Us" />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}