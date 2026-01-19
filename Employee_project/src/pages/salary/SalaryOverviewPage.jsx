import { useEffect, useState } from 'react'
import { getSalaryForMonth } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'
import { currencyINR } from './salaryUtils'

export default function SalaryOverviewPage() {
  const { user } = useAuth()
  const [monthKey, setMonthKey] = useState(monthKeyFromDate(parseISODate(todayISO())))
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    setIsLoading(true)
    setError('')
    try {
      const res = await getSalaryForMonth({ userId: user.id, monthKey })
      setData(res)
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

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Month</label>
            <input className="form-control" type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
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

        {isLoading || !data ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <div className="row g-3">
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Gross</div>
                <div className="h4 mb-0">{currencyINR(data.earnings.gross)}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Total deductions</div>
                <div className="h4 mb-0">{currencyINR(data.deductions.total)}</div>
              </div>
            </div>
            <div className="col-12 col-md-4">
              <div className="border rounded p-3 bg-light">
                <div className="text-muted small">Net pay</div>
                <div className="h4 mb-0">{currencyINR(data.netPay)}</div>
              </div>
            </div>

            <div className="col-12">
              <div className="card">
                <div className="card-body">
                  <div className="fw-semibold mb-2">Attendance snapshot</div>
                  <div className="row g-2">
                    <div className="col-6 col-md-3">
                      <div className="text-muted small">Working days</div>
                      <div className="fw-semibold">{data.workingDays}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted small">Present days</div>
                      <div className="fw-semibold">{data.presentDays}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted small">Absent days</div>
                      <div className="fw-semibold">{data.absentDays}</div>
                    </div>
                    <div className="col-6 col-md-3">
                      <div className="text-muted small">Attendance deduction</div>
                      <div className="fw-semibold">{currencyINR(data.deductions.attendance)}</div>
                    </div>
                  </div>
                  <div className="text-muted small mt-2">
                    Attendance is derived from clock-ins recorded in the Attendance module.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


