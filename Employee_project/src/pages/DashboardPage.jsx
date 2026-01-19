import { useAuth } from '../context/AuthContext'
import { ROLES } from '../data/mockUsers'
import AdminDashboard from './dashboard/AdminDashboard'
import EmployeeDashboard from './dashboard/EmployeeDashboard'
import TeamLeadDashboard from './dashboard/TeamLeadDashboard'

export default function DashboardPage() {
  const { user } = useAuth()

  if (user?.role === ROLES.ADMIN) return <AdminDashboard />
  if (user?.role === ROLES.TEAM_LEAD) return <TeamLeadDashboard />
  return <EmployeeDashboard />
}


