const PREFIX = 'ems_v1_'

export function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJson(key, value) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
}

export function ensureSeed(key, seedValue) {
  const existing = readJson(key, null)
  if (existing === null) {
    writeJson(key, seedValue)
    return seedValue
  }
  return existing
}

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2)}`
}


