import { useAuth } from '../../context/AuthContext'
import ModuleLayout from '../../components/ModuleLayout'
import { ROLES } from '../../data/mockUsers'

export default function LeaveLayout() {
  const { user } = useAuth()
  const isApprover = [ROLES.ADMIN, ROLES.TEAM_LEAD].includes(user?.role)

  return (
    <ModuleLayout
      title="Leave Management"
      subtitle="Apply for leave, track history, and approvals (mock)."
      tabs={[
        { to: '/leave/apply', label: 'Apply', end: true },
        { to: '/leave/history', label: 'My history' },
        ...(isApprover ? [{ to: '/leave/approvals', label: 'Approvals' }] : []),
      ]}
    />
  )
}


