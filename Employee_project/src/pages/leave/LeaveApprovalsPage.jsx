import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { decideLeave, listEmployees, listPendingLeavesForApproval } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { ROLES } from '../../data/mockUsers'

export default function LeaveApprovalsPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [workingId, setWorkingId] = useState('')
  const [error, setError] = useState('')

  const isApprover = [ROLES.ADMIN, ROLES.TEAM_LEAD].includes(user?.role)
  if (!isApprover) return <Navigate to="/unauthorized" replace />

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
      const res = await listPendingLeavesForApproval({ viewerRole: user.role, viewerUserId: user.id })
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

  const enriched = useMemo(() => {
    const empById = new Map(employees.map((e) => [e.id, e]))
    return rows.map((r) => ({ ...r, employee: empById.get(r.userId) }))
  }, [rows, employees])

  async function decide(leaveId, decision) {
    setWorkingId(leaveId)
    setError('')
    try {
      await decideLeave({ leaveId, decision, decidedByUserId: user.id, viewerRole: user.role })
      await load()
    } catch (e) {
      setError(e?.message || 'Failed to update')
    } finally {
      setWorkingId('')
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center">
          <div className="fw-semibold">Pending approvals</div>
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
                  <th>Employee</th>
                  <th>Dates</th>
                  <th>Type</th>
                  <th>Reason</th>
                  <th className="text-end">Action</th>
                </tr>
              </thead>
              <tbody>
                {enriched.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-muted">
                      No pending requests.
                    </td>
                  </tr>
                ) : (
                  enriched.map((l) => (
                    <tr key={l.id}>
                      <td>
                        <div className="fw-semibold">{l.employee?.name || l.userId}</div>
                        <div className="text-muted small">{l.employee?.email || '—'}</div>
                      </td>
                      <td className="text-nowrap">
                        {l.fromDate} → {l.toDate}
                      </td>
                      <td className="text-nowrap">{l.type}</td>
                      <td style={{ minWidth: 240 }}>{l.reason}</td>
                      <td className="text-end text-nowrap">
                        <div className="btn-group btn-group-sm">
                          <button
                            className="btn btn-outline-success"
                            onClick={() => decide(l.id, 'approve')}
                            disabled={workingId === l.id}
                          >
                            Approve
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => decide(l.id, 'reject')}
                            disabled={workingId === l.id}
                          >
                            Reject
                          </button>
                        </div>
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


