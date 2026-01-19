import { useEffect, useMemo, useState } from 'react'
import { getSalaryForMonth } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'
import { currencyINR } from './salaryUtils'

export default function SalaryCalculationPage() {
  const { user } = useAuth()
  const [monthKey, setMonthKey] = useState(monthKeyFromDate(parseISODate(todayISO())))
  const [workingDays, setWorkingDays] = useState(22)
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      setIsLoading(true)
      const res = await getSalaryForMonth({ userId: user.id, monthKey, workingDays: Number(workingDays) || 22 })
      setData(res)
      setIsLoading(false)
    })()
  }, [user.id, monthKey, workingDays])

  const formula = useMemo(() => {
    if (!data) return null
    const perDay = data.earnings.gross / data.workingDays
    return { perDay }
  }, [data])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Month</label>
            <input className="form-control" type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Working days (editable)</label>
            <input
              className="form-control"
              type="number"
              min={1}
              value={workingDays}
              onChange={(e) => setWorkingDays(e.target.value)}
            />
          </div>
        </div>

        <hr />

        {isLoading || !data ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <div className="d-grid gap-3">
            <div className="border rounded p-3 bg-light">
              <div className="fw-semibold mb-2">How salary is calculated (mock)</div>
              <div className="small text-muted">
                We assume gross pay is distributed evenly across working days.
              </div>
              <div className="mt-2">
                <div className="small text-muted">Per-day rate</div>
                <div className="fw-semibold">
                  {currencyINR(data.earnings.gross)} / {data.workingDays} = {currencyINR(formula?.perDay || 0)}
                </div>
              </div>
              <div className="mt-2">
                <div className="small text-muted">Attendance deduction</div>
                <div className="fw-semibold">
                  {currencyINR(formula?.perDay || 0)} × {data.absentDays} absent days = {currencyINR(data.deductions.attendance)}
                </div>
              </div>
              <div className="mt-2">
                <div className="small text-muted">Net pay</div>
                <div className="fw-semibold">
                  Gross {currencyINR(data.earnings.gross)} − total deductions {currencyINR(data.deductions.total)} ={' '}
                  {currencyINR(data.netPay)}
                </div>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12 col-md-4">
                <div className="border rounded p-3">
                  <div className="text-muted small">Present days</div>
                  <div className="h4 mb-0">{data.presentDays}</div>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="border rounded p-3">
                  <div className="text-muted small">Absent days</div>
                  <div className="h4 mb-0">{data.absentDays}</div>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="border rounded p-3">
                  <div className="text-muted small">Net pay</div>
                  <div className="h4 mb-0">{currencyINR(data.netPay)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


