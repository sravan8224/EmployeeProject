import { useEffect, useState } from 'react'
import { listHolidays } from '../../api/mockApi'

export default function HolidayListPage() {
  const [rows, setRows] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      setIsLoading(true)
      const res = await listHolidays()
      setRows(res.slice().sort((a, b) => (a.date > b.date ? 1 : -1)))
      setIsLoading(false)
    })()
  }, [])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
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
                  <th>Holiday</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((h) => (
                  <tr key={h.id}>
                    <td className="text-nowrap">{h.date}</td>
                    <td>{h.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}


