export const ROLES = {
  ADMIN: 'admin',
  TEAM_LEAD: 'team_lead',
  EMPLOYEE: 'employee',
}

const DEFAULT_PASSWORD = 'password123'

const DEFAULT_WORKING_DAYS_PER_MONTH = 20
const DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR = { casual: 12, sick: 12 }

// Org structure (mock "database")
// - HR (Admin)
// - 3 managers (Team Leads): Frontend, Backend, QA
// - Each manager has 5 freshers (Employees)
//
// Salary:
// - HR + Freshers: 60,000 / month
// - Managers: 1,00,000 / month
//
// Joining date:
// - HR + Managers: 2022-01-01
// - Freshers: 2022-06-01
export const mockUsers = [
  {
    id: 'u_hr_1',
    name: 'Harsha (HR)',
    email: 'hr@company.com',
    role: ROLES.ADMIN,
    password: DEFAULT_PASSWORD,
    title: 'HR',
    department: 'HR',
    managerId: null,
    salaryPerMonth: 60000,
    joiningDate: '2022-01-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  },

  {
    id: 'u_mgr_fe',
    name: 'Farhan (Frontend Manager)',
    email: 'fe.manager@company.com',
    role: ROLES.TEAM_LEAD,
    password: DEFAULT_PASSWORD,
    title: 'Manager',
    department: 'Frontend',
    managerId: 'u_hr_1',
    salaryPerMonth: 100000,
    joiningDate: '2022-01-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  },
  {
    id: 'u_mgr_be',
    name: 'Bhavana (Backend Manager)',
    email: 'be.manager@company.com',
    role: ROLES.TEAM_LEAD,
    password: DEFAULT_PASSWORD,
    title: 'Manager',
    department: 'Backend',
    managerId: 'u_hr_1',
    salaryPerMonth: 100000,
    joiningDate: '2022-01-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  },
  {
    id: 'u_mgr_qa',
    name: 'Qadir (QA Manager)',
    email: 'qa.manager@company.com',
    role: ROLES.TEAM_LEAD,
    password: DEFAULT_PASSWORD,
    title: 'Manager',
    department: 'QA',
    managerId: 'u_hr_1',
    salaryPerMonth: 100000,
    joiningDate: '2022-01-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  },

  // Frontend freshers (5)
  ...Array.from({ length: 5 }).map((_, i) => ({
    id: `u_fe_fr_${i + 1}`,
    name: `Frontend Fresher ${i + 1}`,
    email: `fe.fresher${i + 1}@company.com`,
    role: ROLES.EMPLOYEE,
    password: DEFAULT_PASSWORD,
    title: 'Fresher',
    department: 'Frontend',
    managerId: 'u_mgr_fe',
    salaryPerMonth: 60000,
    joiningDate: '2022-06-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  })),

  // Backend freshers (5)
  ...Array.from({ length: 5 }).map((_, i) => ({
    id: `u_be_fr_${i + 1}`,
    name: `Backend Fresher ${i + 1}`,
    email: `be.fresher${i + 1}@company.com`,
    role: ROLES.EMPLOYEE,
    password: DEFAULT_PASSWORD,
    title: 'Fresher',
    department: 'Backend',
    managerId: 'u_mgr_be',
    salaryPerMonth: 60000,
    joiningDate: '2022-06-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  })),

  // QA freshers (5)
  ...Array.from({ length: 5 }).map((_, i) => ({
    id: `u_qa_fr_${i + 1}`,
    name: `QA Fresher ${i + 1}`,
    email: `qa.fresher${i + 1}@company.com`,
    role: ROLES.EMPLOYEE,
    password: DEFAULT_PASSWORD,
    title: 'Fresher',
    department: 'QA',
    managerId: 'u_mgr_qa',
    salaryPerMonth: 60000,
    joiningDate: '2022-06-01',
    noOfWorkingDaysPerMonth: DEFAULT_WORKING_DAYS_PER_MONTH,
    leaveEntitlementPerYear: DEFAULT_LEAVE_ENTITLEMENT_PER_YEAR,
  })),
]

export function getUserById(userId) {
  return mockUsers.find((u) => u.id === userId) || null
}

export function getDirectReportIds(managerId) {
  return mockUsers.filter((u) => u.managerId === managerId).map((u) => u.id)
}

export function findUserByCredentials({ email, password }) {
  const normalizedEmail = String(email || '').trim().toLowerCase()
  const normalizedPassword = String(password || '').trim()

  return (
    mockUsers.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.password === normalizedPassword,
    ) || null
  )
}

