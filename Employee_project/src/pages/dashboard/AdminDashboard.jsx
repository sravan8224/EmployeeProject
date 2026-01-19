import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getSalaryForMonth, listDailyAttendance, listEmployees, listPendingLeavesForApproval } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { currencyINR } from '../salary/salaryUtils'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [employeeCount, setEmployeeCount] = useState(0)
  const [presentCount, setPresentCount] = useState(0)
  const [absentCount, setAbsentCount] = useState(0)
  const [pendingLeavesCount, setPendingLeavesCount] = useState(0)
  const [salaryTotals, setSalaryTotals] = useState({ payroll: 0, deductions: 0, net: 0 })
  const [deptBreakdown, setDeptBreakdown] = useState([])
  const [pendingLeavesPreview, setPendingLeavesPreview] = useState([])

  const today = useMemo(() => todayISO(), [])
  const monthKey = useMemo(() => monthKeyFromDate(parseISODate(today)), [today])

  useEffect(() => {
    ;(async () => {
      const employees = await listEmployees()
      setEmployeeCount(employees.length)

      const todays = await listDailyAttendance({
        isoDate: today,
        viewerRole: user.role,
        viewerUserId: user.id,
      })
      const present = new Set(todays.filter((a) => Boolean(a.inTime)).map((a) => a.userId)).size
      setPresentCount(present)
      setAbsentCount(Math.max(0, employees.length - present))

      const pending = await listPendingLeavesForApproval({ viewerRole: user.role, viewerUserId: user.id })
      setPendingLeavesCount(pending.length)

      // Attendance breakdown by department (today)
      const presentIds = new Set(todays.filter((a) => Boolean(a.inTime)).map((a) => a.userId))
      const byDept = new Map()
      for (const e of employees) {
        const dept = e.department || 'Unknown'
        const cur = byDept.get(dept) || { department: dept, total: 0, present: 0, absent: 0 }
        cur.total += 1
        cur.present += presentIds.has(e.id) ? 1 : 0
        byDept.set(dept, cur)
      }
      const deptRows = Array.from(byDept.values())
        .map((r) => ({ ...r, absent: Math.max(0, r.total - r.present) }))
        .sort((a, b) => b.total - a.total)
      setDeptBreakdown(deptRows)

      // Pending leaves preview (top 5)
      const empById = new Map(employees.map((e) => [e.id, e]))
      const preview = pending
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 5)
        .map((l) => ({ ...l, employee: empById.get(l.userId) }))
      setPendingLeavesPreview(preview)

      // Salary totals (derived from profiles + attendance)
      const all = await Promise.all(
        employees.map((e) => getSalaryForMonth({ userId: e.id, monthKey })),
      )
      const payroll = all.reduce((sum, s) => sum + (s.earnings?.gross || 0), 0)
      const deductions = all.reduce((sum, s) => sum + (s.deductions?.total || 0), 0)
      const net = all.reduce((sum, s) => sum + (s.netPay || 0), 0)
      setSalaryTotals({ payroll, deductions, net })
    })()
  }, [today, monthKey, user.id, user.role])

  return (
    <div className="d-grid gap-3">
      <div className="d-flex align-items-center justify-content-between">
        <div>
          <h1 className="h4 mb-1">Admin Dashboard</h1>
          <div className="text-muted">Overview across the organization</div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Total employees</div>
              <div className="display-6 mb-0">{employeeCount}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Attendance summary (today)</div>
              <div className="h4 mb-0">
                {presentCount} present · {absentCount} absent
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Pending leaves</div>
              <div className="display-6 mb-0">{pendingLeavesCount}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between">
            <div>
              <div className="fw-semibold">Salary overview</div>
              <div className="text-muted small">Month: {monthKey}</div>
            </div>
          </div>

          <div className="row g-3 mt-1">
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Monthly payroll (gross)</div>
                <div className="h5 mb-0">{currencyINR(salaryTotals.payroll)}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Deductions (incl. attendance)</div>
                <div className="h5 mb-0">{currencyINR(salaryTotals.deductions)}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Net payout</div>
                <div className="h5 mb-0">{currencyINR(salaryTotals.net)}</div>
              </div>
            </div>
          </div>
          <div className="text-muted small mt-2">
            Note: Net payout depends on attendance clock-ins recorded in this app (mock).
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold">Attendance by department (today)</div>
                  <div className="text-muted small">{today}</div>
                </div>
              </div>

              <div className="table-responsive mt-3">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th className="text-end">Total</th>
                      <th className="text-end">Present</th>
                      <th className="text-end">Absent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deptBreakdown.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-muted">
                          No data yet.
                        </td>
                      </tr>
                    ) : (
                      deptBreakdown.map((r) => (
                        <tr key={r.department}>
                          <td className="fw-semibold">{r.department}</td>
                          <td className="text-end">{r.total}</td>
                          <td className="text-end">{r.present}</td>
                          <td className="text-end">{r.absent}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div className="fw-semibold">Pending leaves (preview)</div>
                <Link className="btn btn-outline-primary btn-sm" to="/leave/approvals">
                  Open approvals
                </Link>
              </div>

              <div className="table-responsive mt-3">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th className="text-nowrap">Dates</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingLeavesPreview.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="text-muted">
                          No pending requests.
                        </td>
                      </tr>
                    ) : (
                      pendingLeavesPreview.map((l) => (
                        <tr key={l.id}>
                          <td>
                            <div className="fw-semibold">{l.employee?.name || l.userId}</div>
                            <div className="text-muted small">{l.employee?.department || '—'}</div>
                          </td>
                          <td className="text-nowrap">
                            {l.fromDate} → {l.toDate}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="text-muted small mt-2">
                This number increases only when someone submits a leave request.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


