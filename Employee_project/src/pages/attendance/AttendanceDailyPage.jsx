import { useEffect, useMemo, useState } from 'react'
import { listDailyAttendance, listEmployees } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { formatTimeHHMM, todayISO } from '../../utils/date'

function fmt(isoString) {
  if (!isoString) return '—'
  return formatTimeHHMM(new Date(isoString))
}

export default function AttendanceDailyPage() {
  const { user } = useAuth()
  const [date, setDate] = useState(todayISO())
  const [rows, setRows] = useState([])
  const [employees, setEmployees] = useState([])
  const [q, setQ] = useState('')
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
      const res = await listDailyAttendance({
        isoDate: date,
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
  }, [date])

  const enriched = useMemo(() => {
    const byId = new Map(employees.map((e) => [e.id, e]))
    const base = rows.map((r) => ({ ...r, employee: byId.get(r.userId) }))
    const needle = q.trim().toLowerCase()
    if (!needle) return base
    return base.filter((r) => {
      const name = r.employee?.name?.toLowerCase() || ''
      const email = r.employee?.email?.toLowerCase() || ''
      return name.includes(needle) || email.includes(needle) || r.userId.toLowerCase().includes(needle)
    })
  }, [rows, employees, q])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Date</label>
            <input className="form-control" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Search</label>
            <input
              className="form-control"
              placeholder="Name / email"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="col-12 col-md-4 d-flex justify-content-md-end">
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
          <div className="table-responsive">
            <table className="table table-sm align-middle">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th className="text-nowrap">In</th>
                  <th className="text-nowrap">Out</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enriched.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-muted">
                      No records for this date.
                    </td>
                  </tr>
                ) : (
                  enriched.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <div className="fw-semibold">{r.employee?.name || r.userId}</div>
                        <div className="text-muted small">{r.employee?.email || '—'}</div>
                      </td>
                      <td>{fmt(r.inTime)}</td>
                      <td>{fmt(r.outTime)}</td>
                      <td>
                        {r.inTime ? (
                          r.outTime ? (
                            <span className="badge text-bg-success">Present</span>
                          ) : (
                            <span className="badge text-bg-warning">In progress</span>
                          )
                        ) : (
                          <span className="badge text-bg-secondary">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}


