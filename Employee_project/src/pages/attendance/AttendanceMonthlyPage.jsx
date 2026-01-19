import { useEffect, useMemo, useState } from 'react'
import { listEmployees, listMonthlyAttendance } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { formatTimeHHMM, monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'

function fmt(isoString) {
  if (!isoString) return '—'
  return formatTimeHHMM(new Date(isoString))
}

function monthInputFromKey(monthKey) {
  return monthKey
}

export default function AttendanceMonthlyPage() {
  const { user } = useAuth()
  const [monthKey, setMonthKey] = useState(monthKeyFromDate(parseISODate(todayISO())))
  const [rows, setRows] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    ;(async () => {
      const emps = await listEmployees()
      setEmployees(emps)
    })()
  }, [])

  async function load() {
    setIsLoading(true)
    setError('')
    try {
      const res = await listMonthlyAttendance({
        monthKey,
        viewerRole: user.role,
        viewerUserId: user.id,
      })
      setRows(res)
    } catch (e) {
      setError(e?.message || 'Failed to load')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthKey])

  const summary = useMemo(() => {
    const byUser = new Map()
    for (const r of rows) {
      byUser.set(r.userId, (byUser.get(r.userId) || 0) + (r.inTime ? 1 : 0))
    }
    const empById = new Map(employees.map((e) => [e.id, e]))

    if (user.role === 'employee') {
      return [
        {
          userId: user.id,
          name: empById.get(user.id)?.name || user.name,
          presentDays: byUser.get(user.id) || 0,
        },
      ]
    }

    return Array.from(byUser.entries())
      .map(([userId, presentDays]) => ({
        userId,
        name: empById.get(userId)?.name || userId,
        presentDays,
      }))
      .sort((a, b) => b.presentDays - a.presentDays)
  }, [rows, employees, user])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Month</label>
            <input
              className="form-control"
              type="month"
              value={monthInputFromKey(monthKey)}
              onChange={(e) => setMonthKey(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-8 d-flex justify-content-md-end">
            <button className="btn btn-outline-secondary" onClick={load} disabled={isLoading}>
              Refresh
            </button>
          </div>
        </div>

        <hr />

        {error ? (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <>
            <div className="row g-3">
              <div className="col-12 col-lg-5">
                <div className="border rounded p-3 bg-light">
                  <div className="fw-semibold mb-2">Summary</div>
                  <div className="table-responsive">
                    <table className="table table-sm mb-0">
                      <thead>
                        <tr>
                          <th>Employee</th>
                          <th className="text-end">Present days</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.length === 0 ? (
                          <tr>
                            <td colSpan={2} className="text-muted">
                              No data yet.
                            </td>
                          </tr>
                        ) : (
                          summary.map((s) => (
                            <tr key={s.userId}>
                              <td>{s.name}</td>
                              <td className="text-end">{s.presentDays}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="col-12 col-lg-7">
                <div className="fw-semibold mb-2">Raw records</div>
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Employee</th>
                        <th>In</th>
                        <th>Out</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="text-muted">
                            No records in this month.
                          </td>
                        </tr>
                      ) : (
                        rows
                          .slice()
                          .sort((a, b) => (a.date < b.date ? 1 : -1))
                          .map((r) => (
                            <tr key={r.id}>
                              <td className="text-nowrap">{r.date}</td>
                              <td>{employees.find((e) => e.id === r.userId)?.name || r.userId}</td>
                              <td>{fmt(r.inTime)}</td>
                              <td>{fmt(r.outTime)}</td>
                            </tr>
                          ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}


