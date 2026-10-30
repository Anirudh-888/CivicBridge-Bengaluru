import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import './App.css'
import ReportPage from './ReportPage'

// Page placeholders — each will be replaced in later phases
function Home() {
  return (
    <div className="page">
      <h1>CivicBridge Bengaluru</h1>
      <p>Civic accountability platform — IBM Bobathon prototype.</p>
      <p className="muted">Select a section from the navigation bar to get started.</p>
    </div>
  )
}

function Placeholder({ name }) {
  return (
    <div className="page">
      <h2>{name}</h2>
      <p className="muted">This section will be implemented in an upcoming phase.</p>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <header className="navbar">
        <div className="navbar-brand">CivicBridge <span>Bengaluru</span></div>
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
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/map" element={<Placeholder name="Incident Map" />} />
          <Route path="/dashboard" element={<Placeholder name="Authority Dashboard" />} />
          <Route path="/engineers" element={<Placeholder name="Engineering Marketplace" />} />
          <Route path="/verification" element={<Placeholder name="Verification" />} />
          <Route path="/analytics" element={<Placeholder name="Analytics" />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
