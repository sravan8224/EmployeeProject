import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { listDailyAttendance, listEmployees, listPendingLeavesForApproval } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { formatTimeHHMM, todayISO } from '../../utils/date'

function fmt(isoString) {
  if (!isoString) return '—'
  return formatTimeHHMM(new Date(isoString))
}

export default function TeamLeadDashboard() {
  const { user } = useAuth()
  const [teamCount, setTeamCount] = useState(0)
  const [presentCount, setPresentCount] = useState(0)
  const [absentCount, setAbsentCount] = useState(0)
  const [pendingTeamLeaves, setPendingTeamLeaves] = useState(0)
  const [teamMembers, setTeamMembers] = useState([])
  const [todayAttendance, setTodayAttendance] = useState([])
  const [pendingPreview, setPendingPreview] = useState([])

  const today = useMemo(() => todayISO(), [])

  useEffect(() => {
    ;(async () => {
      const employees = await listEmployees()
      const team = employees.filter((e) => e.managerId === user.id)
      setTeamMembers(team)
      setTeamCount(team.length)

      const todays = await listDailyAttendance({
        isoDate: today,
        viewerRole: user.role,
        viewerUserId: user.id,
      })
      setTodayAttendance(todays)
      const present = new Set(todays.filter((a) => Boolean(a.inTime)).map((a) => a.userId)).size
      setPresentCount(present)
      setAbsentCount(Math.max(0, team.length - present))

      const pending = await listPendingLeavesForApproval({ viewerRole: user.role, viewerUserId: user.id })
      setPendingTeamLeaves(pending.length)
      const empById = new Map(team.map((e) => [e.id, e]))
      const preview = pending
        .slice()
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 5)
        .map((l) => ({ ...l, employee: empById.get(l.userId) }))
      setPendingPreview(preview)
    })()
  }, [user.id, user.role, today])

  const attendanceByUserId = useMemo(() => {
    const map = new Map()
    for (const a of todayAttendance) map.set(a.userId, a)
    return map
  }, [todayAttendance])

  return (
    <div className="d-grid gap-3">
      <div>
        <h1 className="h4 mb-1">Team Lead Dashboard</h1>
        <div className="text-muted">Manage your team’s daily flow</div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Team attendance (today)</div>
              <div className="h4 mb-0">
                {presentCount} present · {absentCount} absent
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Team leave requests (pending)</div>
              <div className="display-6 mb-0">{pendingTeamLeaves}</div>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="text-muted small">Team members</div>
              <div className="display-6 mb-0">{teamCount}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          <div className="fw-semibold mb-2">Today’s highlights (mock)</div>
          <ul className="mb-0">
            <li>{pendingTeamLeaves} leave request(s) awaiting approval</li>
            <li>{absentCount} team member(s) have not clocked in today</li>
          </ul>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <div className="fw-semibold">Team attendance (today)</div>
                  <div className="text-muted small">{today}</div>
                </div>
              </div>

              <div className="table-responsive mt-3">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Member</th>
                      <th className="text-nowrap">In</th>
                      <th className="text-nowrap">Out</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {teamMembers.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-muted">
                          No team members found.
                        </td>
                      </tr>
                    ) : (
                      teamMembers.map((m) => {
                        const a = attendanceByUserId.get(m.id)
                        const status = a?.inTime ? (a?.outTime ? 'Present' : 'In progress') : 'Not clocked in'
                        return (
                          <tr key={m.id}>
                            <td>
                              <div className="fw-semibold">{m.name}</div>
                              <div className="text-muted small">{m.email}</div>
                            </td>
                            <td>{fmt(a?.inTime)}</td>
                            <td>{fmt(a?.outTime)}</td>
                            <td>
                              {status === 'Present' ? (
                                <span className="badge text-bg-success">Present</span>
                              ) : status === 'In progress' ? (
                                <span className="badge text-bg-warning">In progress</span>
                              ) : (
                                <span className="badge text-bg-secondary">Not clocked in</span>
                              )}
                            </td>
                          </tr>
                        )
                      })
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
                <div className="fw-semibold">Pending team leaves (preview)</div>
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
                    {pendingPreview.length === 0 ? (
                      <tr>
                        <td colSpan={2} className="text-muted">
                          No pending requests.
                        </td>
                      </tr>
                    ) : (
                      pendingPreview.map((l) => (
                        <tr key={l.id}>
                          <td>
                            <div className="fw-semibold">{l.employee?.name || l.userId}</div>
                            <div className="text-muted small">{l.type}</div>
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
                This updates only when your team submits leave requests.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


