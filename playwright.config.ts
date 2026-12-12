import { defineConfig } from '@playwright/test'

const APP = 'http://localhost:3300'
const MOCK = 'http://localhost:4010'
// Segundo servidor con el reloj de outreach adelantado (licitaciones ya cerradas).
const APP_CLOSED = 'http://localhost:3301'
// Tercero: reloj a 3 días hábiles del cierre de la primera licitación (cierra el 28/12): «cierra pronto».
const APP_LATE = 'http://localhost:3302'

/**
 * Pruebas e2e del formulario y las rutas de la API, contra un build de producción local y
 * servicios simulados (Supabase + SMTP): no tocan ningún servicio real.
 *
 *   npm run test:e2e                              → WebKit (móvil 375×812)
 *   E2E_BROWSERS=webkit,firefox,chromium npm run test:e2e
 *
 * La primera vez: `npx playwright install webkit` (y firefox/chromium si los usas).
 */
const browsers = (process.env.E2E_BROWSERS ?? 'webkit')
  .split(',')
  .map((b) => b.trim())
  .filter(Boolean) as ('webkit' | 'firefox' | 'chromium')[]

export default defineConfig({
  testDir: './e2e',
  // Un solo worker: los tests comparten el servidor y el registro del Supabase simulado.
  workers: 1,
  fullyParallel: false,
  reporter: [['list']],
  use: { baseURL: APP, viewport: { width: 375, height: 812 }, locale: 'es-ES' },
  projects: browsers.map((browserName) => ({
    name: browserName,
    use: { browserName },
  })),
  webServer: [
    {
      command: 'node e2e/mock-services.mjs',
      url: `${MOCK}/_log`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run build && npx next start -p 3300',
      url: APP,
      timeout: 300_000,
      reuseExistingServer: !process.env.CI,
      env: {
        // Como en Vercel producción: incluye el script de Plausible (los tests lo interceptan).
        VERCEL_ENV: 'production',
        // Reloj fijo para la franja de outreach (las licitaciones reales cierran del 21 al 28/12).
        OUTREACH_NOW: '2026-12-04T10:00:00+01:00',
        SUPABASE_URL: MOCK,
        SUPABASE_SERVICE_ROLE_KEY: 'test-secret-key',
        CRON_SECRET: 'test-cron-secret',
        ALERT_SMTP_HOST: 'localhost',
        ALERT_SMTP_PORT: '4025',
        ALERT_SMTP_FROM: 'alertas@test.local',
        // Límite corto (1,5 s) para poder probar que limita los avisos sin datos y no los de leads.
        // Antiabuso: límite alto y ventana corta para poder probarlo sin estorbar al resto de tests.
        LEADS_RATE_LIMIT: '10',
        LEADS_RATE_WINDOW_MS: '3000',
        ALERT_THROTTLE_MS: '1500',
      },
    },
    {
      // Mismo build, reloj a 3 días hábiles del cierre del 28/12 (el 25/12 es festivo): no se acepta.
      command: 'npx next start -p 3302',
      url: APP_LATE,
      timeout: 60_000,
      reuseExistingServer: !process.env.CI,
      env: {
        VERCEL_ENV: 'production',
        OUTREACH_NOW: '2026-12-22T10:00:00+01:00',
        SUPABASE_URL: MOCK,
        SUPABASE_SERVICE_ROLE_KEY: 'test-secret-key',
        ALERT_SMTP_HOST: 'localhost',
        ALERT_SMTP_PORT: '4025',
        ALERT_SMTP_FROM: 'alertas@test.local',
      },
    },
    {
      // Mismo build, reloj posterior a todos los cierres: «ya ha cerrado».
      command: 'npx next start -p 3301',
      url: APP_CLOSED,
      timeout: 60_000,
      reuseExistingServer: !process.env.CI,
      env: {
        VERCEL_ENV: 'production',
        OUTREACH_NOW: '2027-01-01T00:00:00+01:00',
        SUPABASE_URL: MOCK,
        SUPABASE_SERVICE_ROLE_KEY: 'test-secret-key',
      },
    },
  ],
})
