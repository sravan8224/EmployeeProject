import ModuleLayout from '../../components/ModuleLayout'

export default function HolidayCalendarLayout() {
  return (
    <ModuleLayout
      title="Holiday & Calendar"
      subtitle="Company holidays, restricted holidays (RH), and a calendar view (mock)."
      tabs={[
        { to: '/holiday-calendar/calendar', label: 'Calendar', end: true },
        { to: '/holiday-calendar/holidays', label: 'Holidays list' },
        { to: '/holiday-calendar/rh', label: 'Restricted holidays (RH)' },
      ]}
    />
  )
}


