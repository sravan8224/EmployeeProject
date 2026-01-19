import { useEffect, useMemo, useState } from 'react'
import { listMyLeaves } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'

export default function LeaveHistoryPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setIsLoading(true)
    setError('')
    try {
      const res = await listMyLeaves(user.id)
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
  }, [])

  const sorted = useMemo(
    () => rows.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
    [rows],
  )

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center">
          <div className="fw-semibold">My leave requests</div>
          <button className="btn btn-outline-secondary btn-sm" onClick={load} disabled={isLoading}>
            Refresh
          </button>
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
                  <th>Dates</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sorted.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-muted">
                      No leave requests yet.
                    </td>
                  </tr>
                ) : (
                  sorted.map((l) => (
                    <tr key={l.id}>
                      <td className="text-nowrap">
                        {l.fromDate} → {l.toDate}
                      </td>
                      <td className="text-nowrap">{l.type}</td>
                      <td style={{ minWidth: 240 }}>{l.reason}</td>
                      <td>
                        {l.status === 'approved' ? (
                          <span className="badge text-bg-success">Approved</span>
                        ) : l.status === 'rejected' ? (
                          <span className="badge text-bg-danger">Rejected</span>
                        ) : (
                          <span className="badge text-bg-warning">Pending</span>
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


