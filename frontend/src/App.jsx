import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import './App.css'
import LandingPage          from './LandingPage.jsx'
import ReportIssuePage      from './ReportIssuePage.jsx'
import GrievanceStatusPage  from './GrievanceStatusPage.jsx'
import ExploreMapPage        from './ExploreMapPage.jsx'
import EngineerLoginPage    from './EngineerLoginPage.jsx'
import EngineerDashboard    from './EngineerDashboard.jsx'
import AdminLoginPage       from './AdminLoginPage.jsx'
import AdminDashboard       from './AdminDashboard.jsx'
import LoginPortal          from './LoginPortal.jsx'

function Placeholder({ name }) {
  return (
    <div className="page">
      <h2>{name}</h2>
      <p className="muted">This section will be implemented in an upcoming phase.</p>
    </div>
  )
}

// Routes that manage their own full-screen layout
const SHELL_EXCLUDED = [
  '/', '/report', '/status', '/map',
  '/engineer-login', '/engineer-dashboard',
  '/admin-login', '/admin-dashboard',
  '/login',
]

function AppShell({ children }) {
  const location = useLocation()
  const noShell  = SHELL_EXCLUDED.includes(location.pathname)
  if (noShell) return <>{children}</>
  return (
    <>
      <header className="navbar">
        <div className="navbar-brand">Heliri <span>Bengaluru</span></div>
        <nav className="navbar-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/report">Report</NavLink>
          <NavLink to="/status">Status</NavLink>
          <NavLink to="/map">Map</NavLink>
        </nav>
      </header>
      <main className="main-content">{children}</main>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/"                    element={<LandingPage />} />
          <Route path="/report"              element={<ReportIssuePage />} />
          <Route path="/status"              element={<GrievanceStatusPage />} />
          <Route path="/map"                 element={<ExploreMapPage />} />
          <Route path="/engineer-login"      element={<EngineerLoginPage />} />
          <Route path="/engineer-dashboard"  element={<EngineerDashboard />} />
          <Route path="/admin-login"         element={<AdminLoginPage />} />
          <Route path="/admin-dashboard"     element={<AdminDashboard />} />
          <Route path="/login"               element={<LoginPortal />} />
          <Route path="/dashboard"           element={<Placeholder name="Authority Dashboard" />} />
          <Route path="/engineers"           element={<Placeholder name="Engineering Marketplace" />} />
          <Route path="/verification"        element={<Placeholder name="Verification" />} />
          <Route path="/analytics"           element={<Placeholder name="Analytics" />} />
          <Route path="/contact"             element={<Placeholder name="Contact Us" />} />
          <Route path="/about"               element={<Placeholder name="About Us" />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  )
}
