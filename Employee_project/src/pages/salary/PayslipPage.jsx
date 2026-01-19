import { useEffect, useState } from 'react'
import { getSalaryForMonth } from '../../api/mockApi'
import { useAuth } from '../../context/AuthContext'
import { monthKeyFromDate, parseISODate, todayISO } from '../../utils/date'
import { currencyINR } from './salaryUtils'

export default function PayslipPage() {
  const { user } = useAuth()
  const [monthKey, setMonthKey] = useState(monthKeyFromDate(parseISODate(todayISO())))
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    ;(async () => {
      setIsLoading(true)
      const res = await getSalaryForMonth({ userId: user.id, monthKey })
      setData(res)
      setIsLoading(false)
    })()
  }, [user.id, monthKey])

  return (
    <div className="card shadow-sm">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label mb-1">Month</label>
            <input className="form-control" type="month" value={monthKey} onChange={(e) => setMonthKey(e.target.value)} />
          </div>
        </div>

        <hr />

        {isLoading || !data ? (
          <div className="d-flex align-items-center gap-2 text-muted">
            <div className="spinner-border spinner-border-sm" role="status" aria-label="Loading" />
            Loading…
          </div>
        ) : (
          <div className="border rounded p-3">
            <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
              <div>
                <div className="h5 mb-1">Payslip</div>
                <div className="text-muted small">Employee Management System (demo)</div>
              </div>
              <div className="text-end">
                <div className="text-muted small">Month</div>
                <div className="fw-semibold">{data.monthKey}</div>
              </div>
            </div>

            <hr />

            <div className="row g-3">
              <div className="col-12 col-lg-6">
                <div className="fw-semibold mb-2">Employee details</div>
                <div className="small">
                  <div>
                    <span className="text-muted">Name: </span>
                    <span className="fw-semibold">{user.name}</span>
                  </div>
                  <div>
                    <span className="text-muted">Email: </span>
                    <span className="fw-semibold">{user.email}</span>
                  </div>
                  <div>
                    <span className="text-muted">Employee ID: </span>
                    <span className="fw-semibold">{user.id}</span>
                  </div>
                </div>
              </div>
              <div className="col-12 col-lg-6">
                <div className="fw-semibold mb-2">Attendance</div>
                <div className="small">
                  <div>
                    <span className="text-muted">Working days: </span>
                    <span className="fw-semibold">{data.workingDays}</span>
                  </div>
                  <div>
                    <span className="text-muted">Present days: </span>
                    <span className="fw-semibold">{data.presentDays}</span>
                  </div>
                  <div>
                    <span className="text-muted">Absent days: </span>
                    <span className="fw-semibold">{data.absentDays}</span>
                  </div>
                </div>
              </div>
            </div>

            <hr />

            <div className="row g-3">
              <div className="col-12 col-lg-6">
                <div className="fw-semibold mb-2">Earnings</div>
                <div className="table-responsive">
                  <table className="table table-sm mb-0">
                    <tbody>
                      <tr>
                        <td>Basic</td>
                        <td className="text-end">{currencyINR(data.earnings.basic)}</td>
                      </tr>
                      <tr>
                        <td>HRA</td>
                        <td className="text-end">{currencyINR(data.earnings.hra)}</td>
                      </tr>
                      <tr>
                        <td>Allowances</td>
                        <td className="text-end">{currencyINR(data.earnings.allowances)}</td>
                      </tr>
                      <tr className="table-active">
                        <td className="fw-semibold">Gross</td>
                        <td className="text-end fw-semibold">{currencyINR(data.earnings.gross)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="col-12 col-lg-6">
                <div className="fw-semibold mb-2">Deductions</div>
                <div className="table-responsive">
                  <table className="table table-sm mb-0">
                    <tbody>
                      <tr>
                        <td>Fixed deductions</td>
                        <td className="text-end">{currencyINR(data.deductions.fixed)}</td>
                      </tr>
                      <tr>
                        <td>Attendance deduction</td>
                        <td className="text-end">{currencyINR(data.deductions.attendance)}</td>
                      </tr>
                      <tr className="table-active">
                        <td className="fw-semibold">Total</td>
                        <td className="text-end fw-semibold">{currencyINR(data.deductions.total)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <hr />

            <div className="d-flex justify-content-between align-items-center">
              <div className="fw-semibold">Net pay</div>
              <div className="h5 mb-0">{currencyINR(data.netPay)}</div>
            </div>

            <div className="text-muted small mt-2">
              Note: This is a mock payslip UI for the assignment.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


