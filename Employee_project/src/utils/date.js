export function pad2(n) {
  return String(n).padStart(2, '0')
}

export function toISODate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function todayISO() {
  return toISODate(new Date())
}

export function monthKeyFromDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
}

export function parseISODate(iso) {
  const [y, m, d] = String(iso).split('-').map((x) => Number(x))
  return new Date(y, (m || 1) - 1, d || 1)
}

export function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function endOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function daysInMonth(date) {
  return endOfMonth(date).getDate()
}

export function formatTimeHHMM(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}


