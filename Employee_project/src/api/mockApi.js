import { getDirectReportIds, getUserById, mockUsers, ROLES } from '../data/mockUsers'
import { ensureSeed, readJson, uid, writeJson } from './storage'
import { monthKeyFromDate, parseISODate, todayISO, toISODate } from '../utils/date'

// --- seed ---
const SEED = {
  attendance: [],
  leaves: [],
  rhSelectionsByUser: {},
}

ensureSeed('db', SEED)

function db() {
  return readJson('db', SEED)
}

function saveDb(next) {
  writeJson('db', next)
}

function sleep(ms = 250) {
  return new Promise((r) => setTimeout(r, ms))
}

export async function listEmployees() {
  await sleep()
  return mockUsers.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    title: u.title,
    department: u.department,
    managerId: u.managerId,
    salaryPerMonth: u.salaryPerMonth,
    joiningDate: u.joiningDate,
    noOfWorkingDaysPerMonth: u.noOfWorkingDaysPerMonth,
    leaveEntitlementPerYear: u.leaveEntitlementPerYear,
  }))
}

// --- attendance ---
function getAttendanceForDate(userId, isoDate) {
  const d = db()
  return d.attendance.find((a) => a.userId === userId && a.date === isoDate) || null
}

export async function getMyTodayAttendance(userId) {
  await sleep()
  return getAttendanceForDate(userId, todayISO())
}

export async function clockIn(userId) {
  await sleep()
  const d = db()
  const date = todayISO()
  const existing = d.attendance.find((a) => a.userId === userId && a.date === date)
  if (existing?.inTime) return existing

  const now = new Date()
  const record = existing || { id: uid('att'), userId, date }
  record.inTime = record.inTime || now.toISOString()
  record.outTime = record.outTime || null

  const next = {
    ...d,
    attendance: existing
      ? d.attendance.map((a) => (a.id === record.id ? record : a))
      : [record, ...d.attendance],
  }
  saveDb(next)
  return record
}

export async function clockOut(userId) {
  await sleep()
  const d = db()
  const date = todayISO()
  const existing = d.attendance.find((a) => a.userId === userId && a.date === date)
  if (!existing?.inTime) {
    const err = new Error('You must clock-in first')
    err.code = 'CLOCKIN_REQUIRED'
    throw err
  }
  if (existing.outTime) return existing

  const record = { ...existing, outTime: new Date().toISOString() }
  const next = { ...d, attendance: d.attendance.map((a) => (a.id === record.id ? record : a)) }
  saveDb(next)
  return record
}

export async function listDailyAttendance({ isoDate, viewerRole, viewerUserId }) {
  await sleep()
  const d = db()
  const allForDay = d.attendance.filter((a) => a.date === isoDate)

  if (viewerRole === ROLES.EMPLOYEE) {
    return allForDay.filter((a) => a.userId === viewerUserId)
  }

  if (viewerRole === ROLES.TEAM_LEAD) {
    const teamIds = new Set(getDirectReportIds(viewerUserId))
    return allForDay.filter((a) => teamIds.has(a.userId))
  }

  // Admin: show everyone
  return allForDay
}

export async function listMonthlyAttendance({ monthKey, viewerRole, viewerUserId }) {
  await sleep()
  const d = db()
  const inMonth = d.attendance.filter((a) => monthKeyFromDate(parseISODate(a.date)) === monthKey)

  if (viewerRole === ROLES.EMPLOYEE) return inMonth.filter((a) => a.userId === viewerUserId)
  if (viewerRole === ROLES.TEAM_LEAD) {
    const teamIds = new Set(getDirectReportIds(viewerUserId))
    return inMonth.filter((a) => teamIds.has(a.userId))
  }
  return inMonth
}

// --- leave ---
export const LEAVE_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
}

function leaveTypeBucket(type) {
  const t = String(type || '').toLowerCase()
  if (t.includes('sick')) return 'sick'
  // Treat other leave types as casual for demo purposes
  return 'casual'
}

function daysBetweenInclusive(fromISO, toISO) {
  const start = parseISODate(fromISO)
  const end = parseISODate(toISO)
  const ms = 24 * 60 * 60 * 1000
  const diff = Math.floor((end - start) / ms)
  return diff >= 0 ? diff + 1 : 0
}

export async function createLeaveRequest({ userId, fromDate, toDate, type, reason }) {
  await sleep()
  const d = db()

  const record = {
    id: uid('leave'),
    userId,
    fromDate,
    toDate,
    type,
    reason,
    status: LEAVE_STATUS.PENDING,
    decidedBy: null,
    decidedAt: null,
    createdAt: new Date().toISOString(),
  }

  const next = { ...d, leaves: [record, ...d.leaves] }
  saveDb(next)
  return record
}

export async function listMyLeaves(userId) {
  await sleep()
  const d = db()
  return d.leaves.filter((l) => l.userId === userId)
}

export async function listPendingLeavesForApproval({ viewerRole, viewerUserId }) {
  await sleep()
  if (![ROLES.ADMIN, ROLES.TEAM_LEAD].includes(viewerRole)) return []
  const d = db()
  const pending = d.leaves.filter((l) => l.status === LEAVE_STATUS.PENDING)
  if (viewerRole === ROLES.TEAM_LEAD) {
    const teamIds = new Set(getDirectReportIds(viewerUserId))
    return pending.filter((l) => teamIds.has(l.userId))
  }
  return pending
}

export async function decideLeave({ leaveId, decision, decidedByUserId, viewerRole }) {
  await sleep()
  if (![ROLES.ADMIN, ROLES.TEAM_LEAD].includes(viewerRole)) {
    const err = new Error('Not allowed')
    err.code = 'UNAUTHORIZED'
    throw err
  }

  const d = db()
  const existing = d.leaves.find((l) => l.id === leaveId)
  if (!existing) {
    const err = new Error('Leave request not found')
    err.code = 'NOT_FOUND'
    throw err
  }

  const nextStatus = decision === 'approve' ? LEAVE_STATUS.APPROVED : LEAVE_STATUS.REJECTED
  const updated = {
    ...existing,
    status: nextStatus,
    decidedBy: decidedByUserId,
    decidedAt: new Date().toISOString(),
  }
  const next = { ...d, leaves: d.leaves.map((l) => (l.id === leaveId ? updated : l)) }
  saveDb(next)
  return updated
}

export async function getLeaveSummary({ userId, year }) {
  await sleep()
  const profile = getUserById(userId)
  const entitlement = profile?.leaveEntitlementPerYear || { casual: 12, sick: 12 }

  const d = db()
  const y = String(year || new Date().getFullYear())
  const approved = d.leaves.filter(
    (l) => l.userId === userId && l.status === LEAVE_STATUS.APPROVED && String(l.fromDate).startsWith(y),
  )

  const taken = { casual: 0, sick: 0 }
  for (const l of approved) {
    const bucket = leaveTypeBucket(l.type)
    taken[bucket] += daysBetweenInclusive(l.fromDate, l.toDate)
  }

  const available = {
    casual: Math.max(0, (entitlement.casual || 0) - (taken.casual || 0)),
    sick: Math.max(0, (entitlement.sick || 0) - (taken.sick || 0)),
  }

  return { entitlement, taken, available }
}

// --- holidays & RH ---
export const HOLIDAYS = [
  { id: 'h_1', date: '2026-01-26', name: 'Republic Day', type: 'holiday' },
  { id: 'h_2', date: '2026-03-08', name: 'Holi (example)', type: 'holiday' },
  { id: 'h_3', date: '2026-08-15', name: 'Independence Day', type: 'holiday' },
]

export const RESTRICTED_HOLIDAYS = [
  { id: 'rh_1', date: '2026-04-14', name: 'Ugadi (example)', type: 'rh' },
  { id: 'rh_2', date: '2026-12-25', name: 'Christmas', type: 'rh' },
  { id: 'rh_3', date: '2026-11-12', name: 'Diwali (example)', type: 'rh' },
]

export async function listHolidays() {
  await sleep()
  return HOLIDAYS
}

export async function listRestrictedHolidays() {
  await sleep()
  return RESTRICTED_HOLIDAYS
}

export async function getMyRhSelections(userId) {
  await sleep()
  const d = db()
  return d.rhSelectionsByUser[userId] || []
}

export async function toggleRhSelection({ userId, rhId, max = 2 }) {
  await sleep()
  const d = db()
  const current = d.rhSelectionsByUser[userId] || []
  const exists = current.includes(rhId)

  const nextList = exists
    ? current.filter((id) => id !== rhId)
    : current.length >= max
      ? current
      : [...current, rhId]

  const next = {
    ...d,
    rhSelectionsByUser: { ...d.rhSelectionsByUser, [userId]: nextList },
  }
  saveDb(next)
  return nextList
}

// --- salary ---
export async function getSalaryProfile(userId) {
  await sleep()
  const u = getUserById(userId)
  const monthlyCtc = u?.salaryPerMonth || 60000
  const basic = Math.round(monthlyCtc * 0.5)
  const hra = Math.round(monthlyCtc * 0.25)
  const allowances = Math.max(0, monthlyCtc - basic - hra)
  const deductionsFixed = 0

  return { monthlyCtc, basic, hra, allowances, deductionsFixed }
}

export async function getSalaryForMonth({ userId, monthKey, workingDays }) {
  await sleep()
  const profile = await getSalaryProfile(userId)
  const defaultWorkingDays = getUserById(userId)?.noOfWorkingDaysPerMonth || 20
  const wd = Number(workingDays) > 0 ? Number(workingDays) : defaultWorkingDays
  const d = db()
  const monthlyAttendance = d.attendance.filter(
    (a) => a.userId === userId && monthKeyFromDate(parseISODate(a.date)) === monthKey,
  )

  // presentDays = days with clock-in (simple)
  const presentDays = monthlyAttendance.filter((a) => Boolean(a.inTime)).length
  const absentDays = Math.max(0, wd - presentDays)

  const gross = profile.basic + profile.hra + profile.allowances
  const perDay = gross / wd
  const attendanceDeduction = Math.round(perDay * absentDays)
  const totalDeductions = profile.deductionsFixed + attendanceDeduction
  const net = Math.max(0, gross - totalDeductions)

  return {
    monthKey,
    workingDays: wd,
    presentDays,
    absentDays,
    earnings: {
      basic: profile.basic,
      hra: profile.hra,
      allowances: profile.allowances,
      gross,
    },
    deductions: {
      fixed: profile.deductionsFixed,
      attendance: attendanceDeduction,
      total: totalDeductions,
    },
    netPay: net,
  }
}


