/**
 * client.js  --  Heliri Bengaluru centralised API client
 *
 * All backend calls go through this file.
 * Base URL: VITE_API_URL env var (defaults to empty string; Vite proxy handles routing).
 */
import axios from 'axios'

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Session tokens ──────────────────────────────────────────────────────────
// Two separate keys: one for the anonymous citizen UUID, one for role sessions.
const CITIZEN_KEY = 'hb_session_token'
const ROLE_KEY    = 'hb_role_session'

export function getSessionToken() {
  let t = localStorage.getItem(CITIZEN_KEY)
  if (!t) { t = crypto.randomUUID(); localStorage.setItem(CITIZEN_KEY, t) }
  return t
}
export function getRoleSession() {
  try { return JSON.parse(localStorage.getItem(ROLE_KEY) || 'null') } catch { return null }
}
export function setRoleSession(data) {
  localStorage.setItem(ROLE_KEY, JSON.stringify(data))
}
export function clearRoleSession() {
  localStorage.removeItem(ROLE_KEY)
}

// ─── Health ──────────────────────────────────────────────────────────────────
export const checkHealth = () => api.get('/health')

// ─── Reports ─────────────────────────────────────────────────────────────────
export function submitReport(data, photo = null) {
  const form = new FormData()
  form.append('session_token', getSessionToken())
  form.append('category', data.category)
  form.append('title',    data.title)
  if (data.description)    form.append('description',    data.description)
  if (data.address_text)   form.append('address_text',   data.address_text)
  if (data.ward)           form.append('ward',           data.ward)
  if (data.reporter_name)  form.append('reporter_name',  data.reporter_name)
  if (data.reporter_phone) form.append('reporter_phone', data.reporter_phone)
  if (data.latitude  != null) form.append('latitude',  String(data.latitude))
  if (data.longitude != null) form.append('longitude', String(data.longitude))
  if (photo) form.append('photo', photo)
  return api.post('/api/reports', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}
export const fetchReports  = (params = {}) => api.get('/api/reports', { params })
export const fetchReportStatus = (refId) =>
  api.get('/api/reports/' + encodeURIComponent(String(refId).replace(/^#/, '')))
export function upvoteReport(reportId) {
  const form = new FormData()
  form.append('session_token', getSessionToken())
  return api.post('/api/reports/' + reportId + '/upvote', form, { headers: { 'Content-Type': 'multipart/form-data' } })
}

// ─── Material requests ────────────────────────────────────────────────────────
export const submitMaterialRequest = (data) =>
  api.post('/api/material-requests', { ...data, session_token: getSessionToken() })
export const fetchMaterialRequests = (params = {}) =>
  api.get('/api/material-requests', { params: { session_token: getSessionToken(), ...params } })

// ─── Auth (role-based) ────────────────────────────────────────────────────────
export const engineerLogin = (employee_id, pin) =>
  api.post('/api/auth/engineer-login', { employee_id, pin })
export const adminLogin    = (employee_id, pin) =>
  api.post('/api/auth/admin-login',    { employee_id, pin })
export const authMe        = (session_token) =>
  api.get('/api/auth/me', { params: { session_token } })
export const authLogout    = (session_token) =>
  api.post('/api/auth/logout', null, { params: { session_token } })

// ─── Admin (status updates, fund allocation) ──────────────────────────────────
export const adminFetchReports        = (params = {}) => api.get('/api/admin/reports', { params })
export const adminUpdateReportStatus  = (id, new_status, note) =>
  api.patch('/api/admin/reports/' + id + '/status', { new_status, note })
export const adminFetchMatRequests    = (params = {}) => api.get('/api/admin/material-requests', { params })
export const adminUpdateMatReqStatus  = (id, new_status) =>
  api.patch('/api/admin/material-requests/' + id + '/status', { new_status })
export const adminFetchAllocations    = (params = {}) => api.get('/api/admin/fund-allocations', { params })
export const adminCreateAllocation    = (data) => api.post('/api/admin/fund-allocations', data)
