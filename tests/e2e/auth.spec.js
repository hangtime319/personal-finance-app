// @ts-check
import { test, expect } from '@playwright/test';

/**
 * =========================================================================
 * ENGENHARIA DE QUALIDADE (QA) - SUÍTE DE TESTES E2E DE AUTENTICAÇÃO
 * Projeto: Economizaê / Bolso - Mobile Personal Finance App
 * =========================================================================
 * 
 * INSTRUÇÕES PARA EXECUÇÃO:
 * 
 * 1. Execução padrão (utiliza mock seguro do Supabase para validação imediata do fluxo):
 *    npm run test:e2e
 * 
 * 2. Execução com credenciais reais do Supabase (Live Backend):
 *    No PowerShell:
 *      $env:TEST_EMAIL="seu_usuario@email.com"; $env:TEST_PASSWORD="sua_senha"; npm run test:e2e
 *    No Bash/Linux/macOS:
 *      TEST_EMAIL="seu_usuario@email.com" TEST_PASSWORD="sua_senha" npm run test:e2e
 * 
 * 3. Modo interativo com interface visual (UI Mode):
 *    npm run test:e2e:ui
 */

// Variáveis de credenciais configuráveis
export const TEST_EMAIL = process.env.TEST_EMAIL || 'teste.qa@economizae.com';
export const TEST_PASSWORD = process.env.TEST_PASSWORD || 'SenhaSegura123!';

const IS_USING_DEFAULT_CREDENTIALS = TEST_EMAIL === 'teste.qa@economizae.com';

test.describe('Fluxo Crítico de Autenticação - Economizaê / Bolso', () => {

  test('Cenário 1: Deve exibir a tela de login e verificar acessibilidade dos campos', async ({ page }) => {
    // 1. Navegar até a aplicação (rota raiz '/' redireciona para '/login' se deslogado)
    await page.goto('/');

    // Valida que o redirecionamento automático por rota protegida ocorreu
    await expect(page).toHaveURL(/\/login/);

    // 2. Localizar os campos de input de E-mail, Senha e Botão de Submissão
    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');
    const submitButton = page.getByRole('button', { name: /entrar na conta/i });

    // Asserções estruturais e de UX
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute('type', 'email');
    await expect(emailInput).toHaveAttribute('placeholder', 'seu.email@exemplo.com');

    await expect(passwordInput).toBeVisible();
    await expect(passwordInput).toHaveAttribute('type', 'password');

    await expect(submitButton).toBeVisible();
    await expect(submitButton).toBeEnabled();
  });

  test('Cenário 2: Simulação E2E de Login bem-sucedido e carregamento da Dashboard (Mock Supabase)', async ({ page }) => {
    // Interceptação simulada da API do Supabase Auth para garantir determinismo e independência de rede
    await page.route('**/auth/v1/token?grant_type=password', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          access_token: 'fake-jwt-token-e2e',
          token_type: 'bearer',
          expires_in: 3600,
          refresh_token: 'fake-refresh-token',
          user: {
            id: 'qa-test-user-id-001',
            aud: 'authenticated',
            role: 'authenticated',
            email: TEST_EMAIL,
            app_metadata: { provider: 'email' },
            user_metadata: { display_name: 'Usuário QA', full_name: 'Usuário QA' },
            created_at: new Date().toISOString(),
          },
        }),
      });
    });

    // Mock das rotas REST de categorias e transações caso sejam chamadas após login
    await page.route('**/rest/v1/categories*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });
    await page.route('**/rest/v1/transactions*', async (route) => {
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });

    // 1. Navegar até a página inicial de Login (/)
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);

    // 2. Localizar os campos de input de E-mail e Senha
    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');
    const submitButton = page.getByRole('button', { name: /entrar na conta/i });

    // 3. Preencher com credenciais de teste
    await emailInput.fill(TEST_EMAIL);
    await passwordInput.fill(TEST_PASSWORD);

    // 4. Aguardar a resolução da rede (Supabase) ao submeter
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes('/auth/v1/token') && res.status() === 200),
      submitButton.click(),
    ]);

    expect(response.ok()).toBeTruthy();

    // 5. Validar o sucesso afirmando que a tela de Início (Dashboard) foi carregada
    await expect(page).toHaveURL('/', { timeout: 10000 });

    // Verificar se elementos essenciais da tela de Início estão visíveis
    const dashboardTitle = page.getByRole('heading', { name: /olá, usuário qa/i });
    const balanceIndicator = page.getByText(/saldo líquido atual/i);
    const incomeIndicator = page.getByText(/entradas do mês/i);

    await expect(dashboardTitle).toBeVisible({ timeout: 10000 });
    await expect(balanceIndicator).toBeVisible();
    await expect(incomeIndicator).toBeVisible();
  });

  test('Cenário 3: Autenticação Real com Supabase (Live Backend)', async ({ page }) => {
    // Este teste roda diretamente contra o Supabase real configurado no seu .env
    test.skip(
      IS_USING_DEFAULT_CREDENTIALS,
      'Para executar o teste com o Supabase real, configure as variáveis de ambiente TEST_EMAIL e TEST_PASSWORD com um usuário cadastrado.'
    );

    // 1. Navegar até a página inicial (/)
    await page.goto('/');
    await expect(page).toHaveURL(/\/login/);

    // 2. Localizar inputs e botão
    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');
    const submitButton = page.getByRole('button', { name: /entrar na conta/i });

    // 3. Preencher com as credenciais reais fornecidas
    await emailInput.fill(TEST_EMAIL);
    await passwordInput.fill(TEST_PASSWORD);

    // 4. Aguardar resposta da rede e submeter
    const [response] = await Promise.all([
      page.waitForResponse((res) => res.url().includes('/auth/v1/token')),
      submitButton.click(),
    ]);

    expect(response.status()).toBe(200);

    // 5. Validar que a tela de Início foi carregada com sucesso
    await expect(page).toHaveURL('/', { timeout: 12000 });
    await expect(page.getByText(/saldo líquido atual/i)).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/entradas do mês/i)).toBeVisible();
  });

  test('Cenário 4: Validação de feedback de erro com credenciais incorretas', async ({ page }) => {
    await page.goto('/login');

    const emailInput = page.locator('#email');
    const passwordInput = page.locator('#password');
    const submitButton = page.getByRole('button', { name: /entrar na conta/i });

    // Preenche credenciais sabidamente inválidas
    await emailInput.fill('qa_usuario_inexistente@economizae.com');
    await passwordInput.fill('SenhaErrada999!');

    await submitButton.click();

    // Aguarda e valida a exibição da mensagem de erro amigável tratada pelo app
    const errorMessage = page.locator('text=E-mail ou senha incorretos').or(page.locator('.text-error'));
    await expect(errorMessage.first()).toBeVisible({ timeout: 8000 });
  });

});
