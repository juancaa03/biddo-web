import { defineConfig } from '@playwright/test'

const APP = 'http://localhost:3300'
const MOCK = 'http://localhost:4010'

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
  ],
})
