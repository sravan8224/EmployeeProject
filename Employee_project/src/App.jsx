import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthContext'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import UnauthorizedPage from './pages/UnauthorizedPage'
import AttendanceLayout from './pages/attendance/AttendanceLayout'
import AttendanceDailyPage from './pages/attendance/AttendanceDailyPage'
import AttendanceEntryPage from './pages/attendance/AttendanceEntryPage'
import AttendanceMonthlyPage from './pages/attendance/AttendanceMonthlyPage'
import HolidayCalendarLayout from './pages/holiday/HolidayCalendarLayout'
import CalendarPage from './pages/holiday/CalendarPage'
import HolidayListPage from './pages/holiday/HolidayListPage'
import RestrictedHolidayPage from './pages/holiday/RestrictedHolidayPage'
import LeaveLayout from './pages/leave/LeaveLayout'
import LeaveApplyPage from './pages/leave/LeaveApplyPage'
import LeaveApprovalsPage from './pages/leave/LeaveApprovalsPage'
import LeaveHistoryPage from './pages/leave/LeaveHistoryPage'
import SalaryLayout from './pages/salary/SalaryLayout'
import PayslipPage from './pages/salary/PayslipPage'
import SalaryBreakdownPage from './pages/salary/SalaryBreakdownPage'
import SalaryCalculationPage from './pages/salary/SalaryCalculationPage'
import SalaryOverviewPage from './pages/salary/SalaryOverviewPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppShell />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/attendance" element={<AttendanceLayout />}>
                <Route index element={<AttendanceEntryPage />} />
                <Route path="entry" element={<AttendanceEntryPage />} />
                <Route path="daily" element={<AttendanceDailyPage />} />
                <Route path="monthly" element={<AttendanceMonthlyPage />} />
              </Route>

              <Route path="/leave" element={<LeaveLayout />}>
                <Route index element={<LeaveApplyPage />} />
                <Route path="apply" element={<LeaveApplyPage />} />
                <Route path="history" element={<LeaveHistoryPage />} />
                <Route path="approvals" element={<LeaveApprovalsPage />} />
              </Route>

              <Route path="/holiday-calendar" element={<HolidayCalendarLayout />}>
                <Route index element={<CalendarPage />} />
                <Route path="calendar" element={<CalendarPage />} />
                <Route path="holidays" element={<HolidayListPage />} />
                <Route path="rh" element={<RestrictedHolidayPage />} />
              </Route>

              <Route path="/salary" element={<SalaryLayout />}>
                <Route index element={<SalaryOverviewPage />} />
                <Route path="overview" element={<SalaryOverviewPage />} />
                <Route path="breakdown" element={<SalaryBreakdownPage />} />
                <Route path="calculation" element={<SalaryCalculationPage />} />
                <Route path="payslip" element={<PayslipPage />} />
              </Route>
              <Route path="/unauthorized" element={<UnauthorizedPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
