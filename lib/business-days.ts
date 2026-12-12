/**
 * Días hábiles (lunes a viernes, sin festivos NACIONALES de España). Los festivos autonómicos y
 * locales no se descuentan. Las fechas se calculan en hora de Madrid. Sin dependencias; lo usan el
 * servidor (franja de outreach) y las pruebas.
 */

/** Domingo de Pascua (algoritmo gregoriano anónimo) como [mes 1-12, día]. */
function easter(year: number): [number, number] {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return [month, day]
}

/** Festivos nacionales de un año, como `YYYY-MM-DD`: los fijos y el Viernes Santo. */
export function nationalHolidays(year: number): Set<string> {
  const pad = (n: number) => String(n).padStart(2, '0')
  const fixed: [number, number][] = [
    [1, 1], // Año Nuevo
    [1, 6], // Reyes
    [5, 1], // Fiesta del Trabajo
    [8, 15], // Asunción
    [10, 12], // Fiesta Nacional
    [11, 1], // Todos los Santos
    [12, 6], // Constitución
    [12, 8], // Inmaculada
    [12, 25], // Navidad
  ]
  const days = new Set(fixed.map(([m, d]) => `${year}-${pad(m)}-${pad(d)}`))
  const [em, ed] = easter(year)
  const goodFriday = new Date(Date.UTC(year, em - 1, ed - 2))
  days.add(goodFriday.toISOString().slice(0, 10))
  return days
}

/** Fecha `YYYY-MM-DD` de un instante, en hora de Madrid. */
export function madridDate(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Madrid',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
}

/**
 * Días hábiles entre `now` y `close`: los que hay desde el día siguiente a `now` hasta el día de
 * cierre, ambos incluidos. 0 si el cierre es hoy o ya pasó.
 */
export function businessDaysUntil(now: Date, close: Date): number {
  const start = madridDate(now)
  const end = madridDate(close)
  if (end <= start) return 0
  const holidays = new Map<number, Set<string>>()
  let count = 0
  const cursor = new Date(`${start}T12:00:00Z`)
  for (;;) {
    cursor.setUTCDate(cursor.getUTCDate() + 1)
    const iso = cursor.toISOString().slice(0, 10)
    if (iso > end) break
    const dow = cursor.getUTCDay()
    if (dow === 0 || dow === 6) continue
    const year = cursor.getUTCFullYear()
    if (!holidays.has(year)) holidays.set(year, nationalHolidays(year))
    if (holidays.get(year)!.has(iso)) continue
    count++
  }
  return count
}

/** Mínimo de días hábiles hasta el cierre para aceptar una licitación. */
export const MIN_BUSINESS_DAYS = 8
