// @ts-check
import { test, expect } from '@playwright/test';

const MOCK_USER_ID = 'qa-onboarding-user-001';
const MOCK_EMAIL = 'onboarding.qa@economizae.com';

async function setupSupabaseMocks(page) {
  await page.route('**/auth/v1/token?grant_type=password', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: 'fake-jwt-token-onboarding',
        token_type: 'bearer',
        expires_in: 3600,
        refresh_token: 'fake-refresh-token',
        user: {
          id: MOCK_USER_ID,
          aud: 'authenticated',
          role: 'authenticated',
          email: MOCK_EMAIL,
          app_metadata: { provider: 'email' },
          user_metadata: { display_name: 'Maria QA', full_name: 'Maria QA' },
          created_at: new Date().toISOString(),
        },
      }),
    });
  });

  await page.route('**/auth/v1/user', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: MOCK_USER_ID,
        aud: 'authenticated',
        role: 'authenticated',
        email: MOCK_EMAIL,
        user_metadata: { display_name: 'Maria QA', full_name: 'Maria QA' },
      }),
    });
  });

  await page.route('**/rest/v1/categories*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });

  await page.route('**/rest/v1/transactions*', async (route) => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
  });
}

async function loginAsMockUser(page) {
  await page.goto('/');
  await expect(page).toHaveURL(/\/login/);
  await page.locator('#email').fill(MOCK_EMAIL);
  await page.locator('#password').fill('SenhaSegura123!');
  await page.getByRole('button', { name: /entrar na conta/i }).click();
  await expect(page).toHaveURL('/', { timeout: 10000 });
}

test.describe('Tutorial de Primeiro Acesso (OnboardingModal)', () => {
  test('Deve exibir automaticamente no primeiro acesso, percorrer as 6 etapas, persistir no localStorage e permitir reabrir pelo Perfil', async ({ page }) => {
    await setupSupabaseMocks(page);
    await loginAsMockUser(page);

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByText('Passo 1 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /bem-vindo ao economizaê!/i })).toBeVisible();
    await expect(dialog.getByRole('button', { name: /anterior/i })).toBeDisabled();

    // Etapa 2: Início
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 2 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /início: resumo do mês/i })).toBeVisible();

    // Etapa 3: Extrato + teste do atalho "Ir para essa aba"
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 3 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /extrato: histórico completo/i })).toBeVisible();
    await dialog.getByRole('button', { name: /ir para essa aba/i }).click();
    await expect(page).toHaveURL(/\/extrato/);

    // Etapa 4: Relatórios
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 4 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /relatórios: análise por período/i })).toBeVisible();

    // Etapa 5: Perfil
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 5 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /perfil, conta e privacidade/i })).toBeVisible();

    // Etapa 6: Categorias e Lançamento + botão Concluir
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 6 de 6')).toBeVisible();
    await expect(dialog.getByRole('heading', { name: /crie categorias e lançamentos/i })).toBeVisible();

    // Voltar para passo 5 e avançar novamente para testar "Anterior"
    await dialog.getByRole('button', { name: /anterior/i }).click();
    await expect(dialog.getByText('Passo 5 de 6')).toBeVisible();
    await dialog.getByRole('button', { name: /próximo/i }).click();
    await expect(dialog.getByText('Passo 6 de 6')).toBeVisible();

    // Concluir tutorial
    await dialog.getByRole('button', { name: /concluir/i }).click();
    await expect(dialog).toBeHidden();

    // Verificar persistência no localStorage vinculada ao user.id
    const seenFlag = await page.evaluate(
      (key) => localStorage.getItem(key),
      `economizae_onboarding_seen_${MOCK_USER_ID}`
    );
    expect(seenFlag).toBe('true');

    // Recarregar e garantir que o modal não reabre automaticamente
    await page.goto('/perfil');
    await expect(page).toHaveURL(/\/perfil/);
    await expect(dialog).toBeHidden();

    // Reabrir tutorial pelo Perfil
    await page.getByRole('button', { name: /reabrir tutorial/i }).click();
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Passo 1 de 6')).toBeVisible();

    // Pular tutorial
    await dialog.getByRole('button', { name: /pular tutorial/i }).click();
    await expect(dialog).toBeHidden();
  });
});
