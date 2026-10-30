/**
 * Centralised API client for CivicBridge Bengaluru.
 *
 * All backend calls go through this file.
 * The base URL is read from the Vite environment variable VITE_API_URL,
 * which defaults to an empty string so the Vite dev-server proxy handles routing.
 *
 * PROTOTYPE SESSION IDENTITY
 * ──────────────────────────
 * This app uses a UUID stored in localStorage as a "session token" to identify
 * the current browser session. This is NOT secure authentication — it is a
 * lightweight prototype mechanism used only for upvote deduplication and role
 * assignment during the hackathon demonstration.
 * Do not use this pattern in a production system.
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL ?? ''

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ---------------------------------------------------------------------------
// Session token helpers
// ---------------------------------------------------------------------------

const SESSION_KEY = 'civicbridge_session_token'

/** Returns the existing session token, or creates and stores a new one. */
export function getSessionToken() {
  let token = localStorage.getItem(SESSION_KEY)
  if (!token) {
    // Generate a simple UUID v4 in the browser
    token = crypto.randomUUID()
    localStorage.setItem(SESSION_KEY, token)
  }
  return token
}

// ---------------------------------------------------------------------------
// Health
// ---------------------------------------------------------------------------

export const checkHealth = () => api.get('/health')

// ---------------------------------------------------------------------------
// Reports  (Phase 3)
// ---------------------------------------------------------------------------

/**
 * Submit a new civic report.
 * Sends multipart/form-data so an optional photo can be included.
 *
 * @param {object} data - { category, title, description, latitude, longitude, address_text }
 * @param {File|null} photo - optional image file
 * @returns {Promise} axios response
 */
export function submitReport(data, photo = null) {
  const form = new FormData()
  form.append('session_token', getSessionToken())
  form.append('category', data.category)
  form.append('title', data.title)
  if (data.description) form.append('description', data.description)
  form.append('latitude', String(data.latitude))
  form.append('longitude', String(data.longitude))
  if (data.address_text) form.append('address_text', data.address_text)
  if (photo) form.append('photo', photo)

  return api.post('/api/reports', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

/**
 * Fetch the list of submitted reports (newest first).
 * @returns {Promise} axios response whose .data is an array of ReportRead objects
 */
export function fetchReports() {
  return api.get('/api/reports')
}
