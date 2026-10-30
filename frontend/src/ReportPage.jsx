/**
 * ReportPage – Phase 3: Citizen Reporting
 *
 * Renders a form for submitting a new civic report and a list of
 * previously submitted reports below it.
 */

import { useState, useEffect, useRef } from 'react'
import { submitReport, fetchReports } from './api/client'

const CATEGORIES = [
  { value: 'POTHOLE',        label: 'Pothole' },
  { value: 'GARBAGE',        label: 'Garbage / Waste' },
  { value: 'WATER_LEAKAGE',  label: 'Water Leakage' },
  { value: 'DRAINAGE',       label: 'Drainage Problem' },
  { value: 'FLOODING',       label: 'Flooding' },
  { value: 'INFRASTRUCTURE', label: 'Infrastructure Damage' },
  { value: 'STREETLIGHT',    label: 'Street Light' },
  { value: 'OTHER',          label: 'Other' },
]

const CATEGORY_LABEL = Object.fromEntries(CATEGORIES.map(c => [c.value, c.label]))

function formatDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

// ---------------------------------------------------------------------------
// Submission form
// ---------------------------------------------------------------------------

function ReportForm({ onSubmitted }) {
  const [form, setForm] = useState({
    category: 'POTHOLE',
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    address_text: '',
  })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const fileRef = useRef()

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  function handlePhoto(e) {
    const file = e.target.files[0]
    if (!file) return
    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocError('Geolocation is not supported by your browser.')
      return
    }
    setLocating(true)
    setLocError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(prev => ({
          ...prev,
          latitude: String(pos.coords.latitude.toFixed(6)),
          longitude: String(pos.coords.longitude.toFixed(6)),
        }))
        setLocating(false)
      },
      () => {
        setLocError('Could not obtain location. Please enter coordinates manually.')
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)

    const lat = parseFloat(form.latitude)
    const lon = parseFloat(form.longitude)
    if (isNaN(lat) || isNaN(lon)) {
      setError('Please provide valid latitude and longitude.')
      return
    }

    setSubmitting(true)
    try {
      const res = await submitReport(
        { ...form, latitude: lat, longitude: lon },
        photo,
      )
      onSubmitted(res.data)
      // Reset form
      setForm({ category: 'POTHOLE', title: '', description: '', latitude: '', longitude: '', address_text: '' })
      setPhoto(null)
      setPhotoPreview(null)
      if (fileRef.current) fileRef.current.value = ''
    } catch (err) {
      const detail = err?.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map(d => d.msg).join(' '))
      } else {
        setError(detail ?? 'Submission failed. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="report-form" onSubmit={handleSubmit} noValidate>
      <h2>Report a Civic Issue</h2>

      <div className="form-row">
        <label htmlFor="category">Category</label>
        <select id="category" name="category" value={form.category} onChange={handleChange} required>
          {CATEGORIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="form-row">
        <label htmlFor="title">Title <span className="req">*</span></label>
        <input
          id="title" name="title" type="text"
          placeholder="Brief description of the issue"
          value={form.title} onChange={handleChange}
          minLength={5} maxLength={200} required
        />
      </div>

      <div className="form-row">
        <label htmlFor="description">Details</label>
        <textarea
          id="description" name="description" rows={3}
          placeholder="Additional details (optional)"
          value={form.description} onChange={handleChange}
        />
      </div>

      <div className="form-row">
        <label>Location <span className="req">*</span></label>
        <div className="location-row">
          <input
            name="latitude" type="number" step="any"
            placeholder="Latitude" value={form.latitude}
            onChange={handleChange} required
          />
          <input
            name="longitude" type="number" step="any"
            placeholder="Longitude" value={form.longitude}
            onChange={handleChange} required
          />
          <button type="button" className="btn-secondary" onClick={detectLocation} disabled={locating}>
            {locating ? 'Locating…' : 'Use My Location'}
          </button>
        </div>
        {locError && <p className="field-error">{locError}</p>}
      </div>

      <div className="form-row">
        <label htmlFor="address_text">Address (optional)</label>
        <input
          id="address_text" name="address_text" type="text"
          placeholder="e.g. 5th Cross, Indiranagar"
          value={form.address_text} onChange={handleChange}
          maxLength={500}
        />
      </div>

      <div className="form-row">
        <label htmlFor="photo">Photograph (optional)</label>
        <input
          id="photo" type="file" accept="image/*"
          ref={fileRef} onChange={handlePhoto}
        />
        {photoPreview && (
          <img src={photoPreview} alt="Preview" className="photo-preview" />
        )}
      </div>

      {error && <p className="form-error">{error}</p>}

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Submitting…' : 'Submit Report'}
      </button>
    </form>
  )
}

// ---------------------------------------------------------------------------
// Report list
// ---------------------------------------------------------------------------

function ReportList({ reports }) {
  if (reports.length === 0) {
    return <p className="muted" style={{ marginTop: '1.5rem' }}>No reports submitted yet. Be the first!</p>
  }
  return (
    <div className="report-list">
      <h3>Recent Reports ({reports.length})</h3>
      {reports.map(r => (
        <div key={r.id} className="report-card">
          <div className="report-card-header">
            <span className="report-category">{CATEGORY_LABEL[r.category] ?? r.category}</span>
            <span className="report-date">{formatDate(r.created_at)}</span>
          </div>
          <p className="report-title">{r.title}</p>
          {r.description && <p className="report-description">{r.description}</p>}
          {r.address_text && (
            <p className="report-address">📍 {r.address_text}</p>
          )}
          {r.latitude != null && r.longitude != null && (
            <p className="report-coords muted">
              {Number(r.latitude).toFixed(5)}, {Number(r.longitude).toFixed(5)}
            </p>
          )}
          {r.photo_paths && (() => {
            try {
              const paths = JSON.parse(r.photo_paths)
              return paths.length > 0
                ? <img src={paths[0]} alt="Report photo" className="report-photo" />
                : null
            } catch { return null }
          })()}
        </div>
      ))}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page root
// ---------------------------------------------------------------------------

export default function ReportPage() {
  const [reports, setReports] = useState([])
  const [loadError, setLoadError] = useState(null)

  async function loadReports() {
    try {
      const res = await fetchReports()
      setReports(res.data)
    } catch {
      setLoadError('Could not load reports. Is the backend running?')
    }
  }

  useEffect(() => { loadReports() }, [])

  function handleSubmitted(newReport) {
    setReports(prev => [newReport, ...prev])
  }

  return (
    <div className="page report-page">
      <ReportForm onSubmitted={handleSubmitted} />
      {loadError && <p className="form-error" style={{ marginTop: '1rem' }}>{loadError}</p>}
      <ReportList reports={reports} />
    </div>
  )
}
