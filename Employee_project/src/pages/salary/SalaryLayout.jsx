import ModuleLayout from '../../components/ModuleLayout'

export default function SalaryLayout() {
  return (
    <ModuleLayout
      title="Salary"
      subtitle="Monthly breakdown, attendance-linked calculation, and payslip UI (mock)."
      tabs={[
        { to: '/salary/overview', label: 'Overview', end: true },
        { to: '/salary/breakdown', label: 'Breakdown' },
        { to: '/salary/calculation', label: 'Attendance-linked calc' },
        { to: '/salary/payslip', label: 'Payslip' },
      ]}
    />
  )
}


