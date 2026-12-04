/**
 * client.js  --  Heliri Bengaluru centralised API client
 *
 * All backend calls go through this file.
 * - When VITE_API_URL is set, requests go to that backend.
 * - In static deployments (production without VITE_API_URL) or when the local
 *   backend is unreachable, calls automatically fall back to a localStorage-backed
 *   demo store so the entire app works interactively as a standalone showcase.
 */
import axios from 'axios'

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
const FORCE_DEMO =
  import.meta.env.VITE_DEMO_MODE === 'true' ||
  (import.meta.env.PROD && !BASE_URL)

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Session tokens ──────────────────────────────────────────────────────────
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

// ─── Standalone Demo Store (localStorage-backed) ─────────────────────────────
const DEMO_KEYS = {
  reports:     'hb_demo_reports_v1',
  upvotes:     'hb_demo_upvotes_v1',
  matRequests: 'hb_demo_mat_reqs_v1',
  allocations: 'hb_demo_allocations_v1',
}

const DEMO_ENGINEERS = {
  eng001: { pin: '1234', name: 'Suresh Kumar B.', ward: 'Indiranagar' },
  eng002: { pin: '2345', name: 'Priya Sharma',    ward: 'Koramangala' },
  eng003: { pin: '3456', name: 'Mohammed Rashid', ward: 'Jayanagar' },
  eng004: { pin: '4567', name: 'Kavitha Reddy',   ward: 'Whitefield' },
  eng005: { pin: '5678', name: 'Arjun Nair S.',   ward: 'HSR Layout' },
}

const DEMO_ADMINS = {
  admin001: { pin: '9999', name: 'Commissioner BBMP',      dept: 'BBMP HQ' },
  admin002: { pin: '8888', name: 'Dy. Commissioner Roads', dept: 'Roads & Infra' },
  admin003: { pin: '7777', name: 'Finance Officer',        dept: 'Finance & Budget' },
}

const DEPT_MAP = {
  POTHOLE:        'BBMP Roads Division',
  GARBAGE:        'BBMP Solid Waste Management',
  WATER_LEAKAGE:  'BWSSB (Water Supply & Sewerage)',
  DRAINAGE:       'BBMP Storm Water Drains',
  FLOODING:       'BBMP Storm Water Drains',
  INFRASTRUCTURE: 'BBMP Infrastructure & Engineering',
  STREETLIGHT:    'BESCOM (Electricity Supply)',
  OTHER:          'BBMP General Administration',
}

function hoursAgoISO(hours) {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString()
}

const SEED_REPORTS = [
  {
    id: 1,
    tracking_ref: 'HB-2026-84920',
    user_id: 1,
    incident_id: null,
    category: 'POTHOLE',
    title: 'Deep road crater near 100 Feet Road junction',
    description: 'Large pothole causing two-wheeler skids near CMH Road signal.',
    latitude: 12.9784,
    longitude: 77.6408,
    address_text: '100 Feet Rd & CMH Rd Junction, Indiranagar',
    ward: 'Indiranagar',
    reporter_name: 'Ananya R.',
    photo_paths: null,
    upvote_count: 19,
    progress_status: 'IN_PROGRESS',
    created_at: hoursAgoISO(54),
  },
  {
    id: 2,
    tracking_ref: 'HB-2026-73104',
    user_id: 2,
    incident_id: null,
    category: 'DRAINAGE',
    title: 'Blocked storm water drain overflowing onto 12th Main',
    description: 'Silt buildup blocking rainwater flow near residential lane.',
    latitude: 12.9719,
    longitude: 77.6412,
    address_text: '12th Main Road, HAL 2nd Stage, Indiranagar',
    ward: 'Indiranagar',
    reporter_name: 'Karthik M.',
    photo_paths: null,
    upvote_count: 12,
    progress_status: 'ASSIGNED',
    created_at: hoursAgoISO(30),
  },
  {
    id: 3,
    tracking_ref: 'HB-2026-61588',
    user_id: 3,
    incident_id: null,
    category: 'GARBAGE',
    title: 'Uncollected waste pile near 4th Block BDA Complex',
    description: 'Overflowing secondary collection point attracting stray animals.',
    latitude: 12.9352,
    longitude: 77.6245,
    address_text: '4th Block BDA Complex, Koramangala',
    ward: 'Koramangala',
    reporter_name: 'Meera N.',
    photo_paths: null,
    upvote_count: 24,
    progress_status: 'VERIFIED',
    created_at: hoursAgoISO(16),
  },
  {
    id: 4,
    tracking_ref: 'HB-2026-52019',
    user_id: 4,
    incident_id: null,
    category: 'STREETLIGHT',
    title: 'Four consecutive street lights non-functional on 9th Main',
    description: 'Stretch between 30th Cross and 33rd Cross is completely dark after 7 PM.',
    latitude: 12.9299,
    longitude: 77.5838,
    address_text: '9th Main Rd, 4th Block, Jayanagar',
    ward: 'Jayanagar',
    reporter_name: 'Raghavendra S.',
    photo_paths: null,
    upvote_count: 15,
    progress_status: 'ASSIGNED',
    created_at: hoursAgoISO(26),
  },
  {
    id: 5,
    tracking_ref: 'HB-2026-44112',
    user_id: 5,
    incident_id: null,
    category: 'WATER_LEAKAGE',
    title: 'Main BWSSB supply pipe leaking continuously',
    description: 'Clean drinking water wasting near ITPL Main Road footpath.',
    latitude: 12.9698,
    longitude: 77.7499,
    address_text: 'ITPL Main Rd, Brookefield, Whitefield',
    ward: 'Whitefield',
    reporter_name: 'Divya K.',
    photo_paths: null,
    upvote_count: 31,
    progress_status: 'SUBMITTED',
    created_at: hoursAgoISO(6),
  },
  {
    id: 6,
    tracking_ref: 'HB-2026-39045',
    user_id: 6,
    incident_id: null,
    category: 'POTHOLE',
    title: 'Damaged speed breaker & asphalt erosion at 8th Cross',
    description: 'Repaired and resurfaced after citizen escalation.',
    latitude: 13.0068,
    longitude: 77.5692,
    address_text: '8th Cross Bus Stop, Malleswaram',
    ward: 'Malleswaram',
    reporter_name: 'Vikram P.',
    photo_paths: null,
    upvote_count: 28,
    progress_status: 'RESOLVED',
    created_at: hoursAgoISO(92),
  },
]

const SEED_MAT_REQUESTS = [
  {
    id: 1,
    assignment_id: 1,
    session_token: 'demo-eng001',
    item_name: 'Cold-mix Bitumen Bags (25 kg)',
    quantity: 18,
    unit: 'bags',
    estimated_cost: 14400,
    vendor_name: 'Namma Infra Supplies',
    notes: 'For immediate pothole patching at 100 Feet Rd junction',
    status: 'PENDING',
    created_at: hoursAgoISO(20),
  },
  {
    id: 2,
    assignment_id: 2,
    session_token: 'demo-eng001',
    item_name: 'Precast RCC Drain Slab Covers',
    quantity: 6,
    unit: 'units',
    estimated_cost: 27000,
    vendor_name: 'Kaveri Concrete Works',
    notes: 'Replacement covers for 12th Main storm drain',
    status: 'APPROVED',
    created_at: hoursAgoISO(40),
  },
]

const SEED_ALLOCATIONS = [
  {
    id: 1,
    ward: 'Indiranagar',
    category: 'POTHOLE',
    amount_inr: 250000,
    description: 'Q4 emergency arterial road patching & resurfacing',
    allocated_by: 'Commissioner BBMP',
    status: 'ACTIVE',
    created_at: hoursAgoISO(72),
  },
  {
    id: 2,
    ward: 'Jayanagar',
    category: 'STREETLIGHT',
    amount_inr: 120000,
    description: 'LED streetlight fixture replacement along 9th Main',
    allocated_by: 'Finance Officer',
    status: 'ACTIVE',
    created_at: hoursAgoISO(48),
  },
]

function readStore(key, seed) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore storage parse issues */ }
  const initial = JSON.parse(JSON.stringify(seed))
  try { localStorage.setItem(key, JSON.stringify(initial)) } catch { /* ignore */ }
  return initial
}

function writeStore(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* ignore */ }
}

function httpError(status, detail) {
  const err = new Error(detail)
  err.response = { status, data: { detail } }
  return Promise.reject(err)
}

function buildActivityLog(report) {
  const steps = ['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED']
  const idx = Math.max(0, steps.indexOf(report.progress_status))
  const messages = [
    'Grievance registered and tracking reference assigned.',
    'Issue verified by BBMP supervisor and forwarded to department.',
    'Assigned to field engineer for inspection.',
    'Engineer on-site. Repair work in progress.',
    'Issue resolved. Site inspection completed and closed.',
  ]
  const offsetsHours = [0, 4, 28, 52, 76]
  const baseMs = new Date(report.created_at).getTime() || Date.now()
  return Array.from({ length: idx + 1 }, (_, i) => {
    const d = new Date(baseMs + offsetsHours[i] * 3600 * 1000)
    return {
      timestamp: d.toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true,
      }),
      message: messages[i],
    }
  })
}

function buildStatusDetail(report) {
  const engineers = ['Suresh Kumar B.', 'Priya Sharma', 'Mohammed Rashid', 'Kavitha Reddy', 'Arjun Nair S.']
  const steps = ['SUBMITTED', 'VERIFIED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED']
  const idx = Math.max(0, steps.indexOf(report.progress_status))
  const expected = new Date((new Date(report.created_at).getTime() || Date.now()) + 7 * 86400 * 1000)
    .toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  return {
    id: report.id,
    tracking_ref: report.tracking_ref,
    category: report.category,
    title: report.title,
    description: report.description,
    ward: report.ward,
    address_text: report.address_text,
    progress_status: report.progress_status,
    upvote_count: report.upvote_count ?? 0,
    created_at: report.created_at,
    department: DEPT_MAP[report.category] || 'BBMP General Administration',
    engineer_name: idx >= 2 ? engineers[report.id % engineers.length] : null,
    expected_resolution: expected,
    activity_log: buildActivityLog(report),
  }
}

const demoApi = {
  checkHealth: async () => ({ data: { status: 'ok', app: 'CivicBridge Bengaluru (Demo Mode)' } }),

  submitReport: async (data) => {
    const reports = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    const nextId = reports.reduce((m, r) => Math.max(m, r.id || 0), 0) + 1
    const digits = String(Math.floor(10000 + Math.random() * 90000))
    const report = {
      id: nextId,
      tracking_ref: `HB-${new Date().getFullYear()}-${digits}`,
      user_id: 1,
      incident_id: null,
      category: data.category,
      title: data.title,
      description: data.description || null,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      address_text: data.address_text || null,
      ward: data.ward || null,
      reporter_name: data.reporter_name || null,
      photo_paths: null,
      upvote_count: 0,
      progress_status: 'SUBMITTED',
      created_at: new Date().toISOString(),
    }
    reports.unshift(report)
    writeStore(DEMO_KEYS.reports, reports)
    return { data: report }
  },

  fetchReports: async (params = {}) => {
    let list = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    if (params.ward) {
      const w = params.ward.toLowerCase()
      list = list.filter(r => (r.ward || '').toLowerCase().includes(w))
    }
    if (params.category) {
      list = list.filter(r => r.category === params.category)
    }
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    const skip = params.skip || 0
    const limit = params.limit || 50
    return { data: list.slice(skip, skip + limit) }
  },

  fetchReportStatus: async (refId) => {
    const clean = String(refId).replace(/^#/, '').trim()
    const reports = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    let report = reports.find(r => (r.tracking_ref || '').toLowerCase() === clean.toLowerCase())
    if (!report && /^\d+$/.test(clean)) {
      report = reports.find(r => r.id === Number(clean))
    }
    if (!report) return httpError(404, `No report found for reference '${refId}'.`)
    return { data: buildStatusDetail(report) }
  },

  upvoteReport: async (reportId) => {
    const token = getSessionToken()
    const upvotes = readStore(DEMO_KEYS.upvotes, {})
    const key = `${reportId}:${token}`
    if (upvotes[key]) return httpError(409, 'You have already upvoted this report.')
    const reports = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    const report = reports.find(r => r.id === Number(reportId))
    if (!report) return httpError(404, 'Report not found.')
    report.upvote_count = (report.upvote_count || 0) + 1
    upvotes[key] = true
    writeStore(DEMO_KEYS.reports, reports)
    writeStore(DEMO_KEYS.upvotes, upvotes)
    return { data: { report_id: report.id, upvote_count: report.upvote_count } }
  },

  submitMaterialRequest: async (data) => {
    const reqs = readStore(DEMO_KEYS.matRequests, SEED_MAT_REQUESTS)
    const nextId = reqs.reduce((m, r) => Math.max(m, r.id || 0), 0) + 1
    const req = {
      id: nextId,
      assignment_id: data.assignment_id ?? null,
      session_token: getSessionToken(),
      item_name: data.item_name,
      quantity: data.quantity ?? 1,
      unit: data.unit ?? null,
      estimated_cost: data.estimated_cost ?? null,
      vendor_name: data.vendor_name ?? null,
      notes: data.notes ?? null,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    }
    reqs.unshift(req)
    writeStore(DEMO_KEYS.matRequests, reqs)
    return { data: req }
  },

  fetchMaterialRequests: async (params = {}) => {
    let reqs = readStore(DEMO_KEYS.matRequests, SEED_MAT_REQUESTS)
    if (params.assignment_id != null) {
      reqs = reqs.filter(r => r.assignment_id === Number(params.assignment_id))
    }
    return { data: reqs }
  },

  engineerLogin: async (employee_id, pin) => {
    const cred = DEMO_ENGINEERS[(employee_id || '').toLowerCase()]
    if (!cred || cred.pin !== pin) return httpError(401, 'Invalid employee ID or PIN.')
    return {
      data: {
        session_token: `hb_demo_${crypto.randomUUID()}`,
        role: 'ENGINEER',
        display_name: cred.name,
        extra: { ward: cred.ward, employee_id },
      },
    }
  },

  adminLogin: async (employee_id, pin) => {
    const cred = DEMO_ADMINS[(employee_id || '').toLowerCase()]
    if (!cred || cred.pin !== pin) return httpError(401, 'Invalid employee ID or PIN.')
    return {
      data: {
        session_token: `hb_demo_${crypto.randomUUID()}`,
        role: 'ADMIN',
        display_name: cred.name,
        extra: { dept: cred.dept, employee_id },
      },
    }
  },

  authMe: async () => {
    const sess = getRoleSession()
    if (!sess) return httpError(401, 'Session expired or invalid.')
    return { data: sess }
  },

  authLogout: async () => ({ data: { message: 'Logged out.' } }),

  adminFetchReports: async (params = {}) => {
    let list = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    if (params.ward) {
      const w = params.ward.toLowerCase()
      list = list.filter(r => (r.ward || '').toLowerCase().includes(w))
    }
    if (params.progress_status) {
      const s = params.progress_status.toUpperCase()
      list = list.filter(r => r.progress_status === s)
    }
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    const skip = params.skip || 0
    const limit = params.limit || 100
    return { data: list.slice(skip, skip + limit) }
  },

  adminUpdateReportStatus: async (id, new_status) => {
    const reports = readStore(DEMO_KEYS.reports, SEED_REPORTS)
    const report = reports.find(r => r.id === Number(id))
    if (!report) return httpError(404, 'Report not found.')
    report.progress_status = String(new_status).toUpperCase()
    writeStore(DEMO_KEYS.reports, reports)
    return { data: { id: report.id, tracking_ref: report.tracking_ref, progress_status: report.progress_status } }
  },

  adminFetchMatRequests: async (params = {}) => {
    let reqs = readStore(DEMO_KEYS.matRequests, SEED_MAT_REQUESTS)
    if (params.req_status) {
      const s = params.req_status.toUpperCase()
      reqs = reqs.filter(r => r.status === s)
    }
    reqs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return { data: reqs }
  },

  adminUpdateMatReqStatus: async (id, new_status) => {
    const reqs = readStore(DEMO_KEYS.matRequests, SEED_MAT_REQUESTS)
    const req = reqs.find(r => r.id === Number(id))
    if (!req) return httpError(404, 'Material request not found.')
    req.status = String(new_status).toUpperCase()
    writeStore(DEMO_KEYS.matRequests, reqs)
    return { data: { id: req.id, status: req.status } }
  },

  adminFetchAllocations: async (params = {}) => {
    let allocs = readStore(DEMO_KEYS.allocations, SEED_ALLOCATIONS)
    if (params.ward) {
      const w = params.ward.toLowerCase()
      allocs = allocs.filter(a => (a.ward || '').toLowerCase().includes(w))
    }
    allocs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return { data: allocs }
  },

  adminCreateAllocation: async (data) => {
    const allocs = readStore(DEMO_KEYS.allocations, SEED_ALLOCATIONS)
    const nextId = allocs.reduce((m, a) => Math.max(m, a.id || 0), 0) + 1
    const alloc = {
      id: nextId,
      ward: data.ward,
      category: data.category || null,
      amount_inr: data.amount_inr,
      description: data.description || null,
      allocated_by: data.allocated_by || 'Admin',
      status: 'ACTIVE',
      created_at: new Date().toISOString(),
    }
    allocs.unshift(alloc)
    writeStore(DEMO_KEYS.allocations, allocs)
    return { data: alloc }
  },
}

/**
 * Call the real backend when available; in static production builds (no VITE_API_URL)
 * or when the local dev backend is offline, seamlessly fall back to demoApi.
 */
async function withDemoFallback(liveCall, demoCall) {
  if (FORCE_DEMO) return demoCall()
  try {
    const res = await liveCall()
    // Guard against static hosts returning index.html (string) for /api/* routes
    if (typeof res?.data === 'string' && res.data.trimStart().startsWith('<')) {
      return demoCall()
    }
    return res
  } catch (err) {
    const status = err?.response?.status
    if (!BASE_URL && (!status || status >= 500 || status === 404)) {
      return demoCall()
    }
    throw err
  }
}

// ─── Health ──────────────────────────────────────────────────────────────────
export const checkHealth = () =>
  withDemoFallback(() => api.get('/health'), () => demoApi.checkHealth())

// ─── Reports ─────────────────────────────────────────────────────────────────
export function submitReport(data, photo = null) {
  return withDemoFallback(
    () => {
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
    },
    () => demoApi.submitReport(data, photo),
  )
}

export const fetchReports = (params = {}) =>
  withDemoFallback(() => api.get('/api/reports', { params }), () => demoApi.fetchReports(params))

export const fetchReportStatus = (refId) =>
  withDemoFallback(
    () => api.get('/api/reports/' + encodeURIComponent(String(refId).replace(/^#/, ''))),
    () => demoApi.fetchReportStatus(refId),
  )

export function upvoteReport(reportId) {
  return withDemoFallback(
    () => {
      const form = new FormData()
      form.append('session_token', getSessionToken())
      return api.post('/api/reports/' + reportId + '/upvote', form, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    () => demoApi.upvoteReport(reportId),
  )
}

// ─── Material requests ────────────────────────────────────────────────────────
export const submitMaterialRequest = (data) =>
  withDemoFallback(
    () => api.post('/api/material-requests', { ...data, session_token: getSessionToken() }),
    () => demoApi.submitMaterialRequest(data),
  )

export const fetchMaterialRequests = (params = {}) =>
  withDemoFallback(
    () => api.get('/api/material-requests', { params: { session_token: getSessionToken(), ...params } }),
    () => demoApi.fetchMaterialRequests(params),
  )

// ─── Auth (role-based) ────────────────────────────────────────────────────────
export const engineerLogin = (employee_id, pin) =>
  withDemoFallback(
    () => api.post('/api/auth/engineer-login', { employee_id, pin }),
    () => demoApi.engineerLogin(employee_id, pin),
  )

export const adminLogin = (employee_id, pin) =>
  withDemoFallback(
    () => api.post('/api/auth/admin-login', { employee_id, pin }),
    () => demoApi.adminLogin(employee_id, pin),
  )

export const authMe = (session_token) =>
  withDemoFallback(
    () => api.get('/api/auth/me', { params: { session_token } }),
    () => demoApi.authMe(session_token),
  )

export const authLogout = (session_token) =>
  withDemoFallback(
    () => api.post('/api/auth/logout', null, { params: { session_token } }),
    () => demoApi.authLogout(session_token),
  )

// ─── Admin (status updates, fund allocation) ──────────────────────────────────
export const adminFetchReports = (params = {}) =>
  withDemoFallback(
    () => api.get('/api/admin/reports', { params }),
    () => demoApi.adminFetchReports(params),
  )

export const adminUpdateReportStatus = (id, new_status, note) =>
  withDemoFallback(
    () => api.patch('/api/admin/reports/' + id + '/status', { new_status, note }),
    () => demoApi.adminUpdateReportStatus(id, new_status, note),
  )

export const adminFetchMatRequests = (params = {}) =>
  withDemoFallback(
    () => api.get('/api/admin/material-requests', { params }),
    () => demoApi.adminFetchMatRequests(params),
  )

export const adminUpdateMatReqStatus = (id, new_status) =>
  withDemoFallback(
    () => api.patch('/api/admin/material-requests/' + id + '/status', { new_status }),
    () => demoApi.adminUpdateMatReqStatus(id, new_status),
  )

export const adminFetchAllocations = (params = {}) =>
  withDemoFallback(
    () => api.get('/api/admin/fund-allocations', { params }),
    () => demoApi.adminFetchAllocations(params),
  )

export const adminCreateAllocation = (data) =>
  withDemoFallback(
    () => api.post('/api/admin/fund-allocations', data),
    () => demoApi.adminCreateAllocation(data),
  )
