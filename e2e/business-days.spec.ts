import { expect, test } from '@playwright/test'
import {
  businessDaysUntil,
  madridDate,
  MIN_BUSINESS_DAYS,
  nationalHolidays,
} from '../lib/business-days'

const d = (iso: string) => new Date(`${iso}T10:00:00+01:00`)

test('festivos nacionales: fijos y Viernes Santo', () => {
  const h26 = nationalHolidays(2026)
  for (const day of [
    '2026-01-01',
    '2026-01-06',
    '2026-05-01',
    '2026-12-06',
    '2026-12-08',
    '2026-12-25',
  ])
    expect(h26.has(day), day).toBe(true)
  // Viernes Santo: 3/4/2026 y 26/3/2027.
  expect(h26.has('2026-04-03')).toBe(true)
  expect(nationalHolidays(2027).has('2027-03-26')).toBe(true)
  expect(h26.has('2026-12-24')).toBe(false)
})

test('días hábiles hasta el cierre: sin fines de semana ni festivos, hoy no cuenta', () => {
  // Lunes 14/12 → miércoles 23/12: 15,16,17,18,21,22,23 = 7 (el 8/12 queda atrás).
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-23'))).toBe(7)
  // → jueves 24/12: 8 (justo el mínimo).
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-24'))).toBe(8)
  expect(MIN_BUSINESS_DAYS).toBe(8)
  // El 25/12 (festivo) y el fin de semana no suman: hasta lunes 28/12 sigue siendo 8 + 1.
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-25'))).toBe(8)
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-28'))).toBe(9)
  // Cierre hoy, ayer o en fin de semana anterior: 0.
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-14'))).toBe(0)
  expect(businessDaysUntil(d('2026-12-14'), d('2026-12-10'))).toBe(0)
  // Viernes → lunes siguiente: 1.
  expect(businessDaysUntil(d('2026-12-18'), d('2026-12-21'))).toBe(1)
  // Cambio de año con 1/1 y 6/1 festivos: 30/12 → 7/1 = 31/12, 4/1, 5/1, 7/1 = 4.
  expect(businessDaysUntil(d('2026-12-30'), d('2027-01-07'))).toBe(4)
})

test('la fecha se calcula en hora de Madrid', () => {
  expect(madridDate(new Date('2026-12-14T23:30:00Z'))).toBe('2026-12-15')
  expect(madridDate(new Date('2026-12-14T22:30:00Z'))).toBe('2026-12-14')
})
