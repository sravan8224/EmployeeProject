import { useEffect, useState } from 'react'
import { getMyRhSelections, listRestrictedHolidays, toggleRhSelection } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'

export default function RestrictedHolidayPage() {
  const { user } = useAuth()
  const [rows, setRows] = useState([])
  const [selected, setSelected] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setIsLoading(true)
    setError('')
    try {
      const [rh, sel] = await Promise.all([listRestrictedHolidays(), getMyRhSelections(user.id)])
      setRows(rh.slice().sort((a, b) => (a.date > b.date ? 1 : -1)))
      setSelected(sel)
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

  async function toggle(rhId) {
    setError('')
    try {
      const next = await toggleRhSelection({ userId: user.id, rhId, max: 2 })
      setSelected(next)
      if (!next.includes(rhId) && selected.includes(rhId)) return
      if (next.length === 2 && !selected.includes(rhId)) return
      if (!next.includes(rhId) && !selected.includes(rhId)) {
        setError('You can select up to 2 restricted holidays.')
      }
    } catch (e) {
      setError(e?.message || 'Failed to update')
    }
  }

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="d-flex align-items-center justify-content-between">
          <div className="text-muted small">Select up to 2 RH (stored in localStorage)</div>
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
                  <th>Date</th>
                  <th>Restricted holiday</th>
                  <th className="text-end">Select</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((h) => {
                  const isChecked = selected.includes(h.id)
                  return (
                    <tr key={h.id}>
                      <td className="text-nowrap">{h.date}</td>
                      <td>{h.name}</td>
                      <td className="text-end">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggle(h.id)}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}


