import { defineConfig, devices } from '@playwright/test';

/**
 * Configuração Playwright para Economizaê / Bolso - Mobile Personal Finance App
 * Veja: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30 * 1000,
  expect: {
    timeout: 8000,
  },
  /* Executa os testes em arquivos em paralelo */
  fullyParallel: true,
  /* Falha o build se houver test.only no CI */
  forbidOnly: !!process.env.CI,
  /* Tentativas extras no CI para evitar flaky tests */
  retries: process.env.CI ? 2 : 0,
  /* Workers paralelos */
  workers: process.env.CI ? 1 : undefined,
  /* Relatórios em HTML e lista no terminal */
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    /* URL base do Vite local */
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5173',
    /* Rastreamento de traces apenas na primeira tentativa com falha */
    trace: 'on-first-retry',
    /* Captura de tela ao falhar */
    screenshot: 'only-on-failure',
    /* Gravação de vídeo das falhas */
    video: 'retain-on-failure',
  },

  /* Projetos de navegadores para teste */
  projects: [
    {
      name: 'Desktop Chrome',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Chrome (Pixel 5)',
      use: { ...devices['Pixel 5'] },
    },
  ],

  /* Inicia o servidor local do Vite automaticamente se não estiver rodando */
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
