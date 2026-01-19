import ModuleLayout from '../../components/ModuleLayout'

export default function AttendanceLayout() {
  return (
    <ModuleLayout
      title="Attendance"
      subtitle="Clock in/out, view daily logs, and monthly summary (mock)."
      tabs={[
        { to: '/attendance/entry', label: 'In/Out Entry', end: true },
        { to: '/attendance/daily', label: 'Daily List' },
        { to: '/attendance/monthly', label: 'Monthly View' },
      ]}
    />
  )
}


