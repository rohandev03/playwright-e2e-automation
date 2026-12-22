import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

/**
 * NOTA EXPLICATIVA:
 * Cargar variables de entorno desde el archivo '.env' en la raíz.
 * Esto permite evitar código hardcodeado (credenciales, URL base, etc.) y separar la configuración del código fuente.
 */
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * NOTA EXPLICATIVA:
 * Configuración centralizada de Playwright.
 * Aquí se definen los parámetros de ejecución en paralelo, multi-navegador, reintentos y reportería.
 */
export default defineConfig({
  // Directorio raíz donde Playwright buscará las pruebas (*.spec.ts)
  testDir: './tests',

  // Habilita la ejecución paralela para todas las pruebas dentro de los archivos.
  // Esto acelera drásticamente la ejecución aprovechando múltiples núcleos de CPU.
  fullyParallel: true,

  // Detiene inmediatamente la suite si por error se dejó un 'test.only' activo en CI.
  forbidOnly: !!process.env.CI,

  // Reintentos automáticos para mitigar "flaky tests" (pruebas inconsistentes).
  // En entornos locales se ejecuta 0 veces; en CI prioriza reintentos más altos ante fallos transitorios/red
  // y difiere los reintentos al final para ejecutar primero toda la suite principal en paralelo.
  retries: process.env.CI
    ? [
        { count: 1 },
        {
          count: 2,
          condition:
            /Timeout.*exceeded|Target crashed|worker process exited unexpectedly|ECONNRESET|ETIMEDOUT|net::ERR_/,
        },
      ]
    : 0,
  retryStrategy: 'deferred',

  // Número de hilos (workers) ejecutándose de manera simultánea.
  workers: 4,

  // Configuración de reportes generados tras la ejecución.
  // Generamos un reporte HTML completo para visualización interactiva y un archivo JUnit XML para Jenkins.
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'playwright-report/results.xml' }],
  ],

  // Configuración compartida para todos los proyectos (navegadores).
  use: {
    // URL base de la aplicación bajo prueba. Se lee desde el archivo '.env' o usa Conduit por defecto.
    baseURL: process.env.BASE_URL || 'https://conduit.bondaracademy.com',

    // Captura capturas de pantalla únicamente cuando una prueba falla, optimizando el rendimiento.
    screenshot: 'only-on-failure',

    // Graba video y lo conserva únicamente en caso de fallo para análisis posterior.
    video: 'retain-on-failure',

    // Registra la traza en cada ejecución y la conserva en cualquier intento fallido o reintento.
    // Esto permite inspeccionar también el fallo original (no solo el primer reintento) en la UI de Playwright.
    trace: 'retain-on-failure-and-retries',
  },

  // Configuración de proyectos para probar en múltiples motores de navegación en paralelo.
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});
