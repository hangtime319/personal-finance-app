/**
 * Utilitários de formatação e conversão de moeda brasileira (BRL).
 */

/**
 * Formata em tempo real o valor de entrada para o padrão monetário BRL (ex: '1' -> '0,01', '125050' -> '1.250,50').
 * Remove caracteres não numéricos (\D), calcula os centavos e aplica formatação pt-BR com 2 casas decimais.
 * Se não houver dígitos válidos ou se o valor for zero, retorna string vazia.
 *
 * @param {string|number} rawValue - Valor digitado ou numérico
 * @returns {string} - String formatada no padrão brasileiro (ex: "1.250,50") ou vazia ("")
 */
export const formatCurrencyInput = (rawValue) => {
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return '';
  }

  // Se já for numérico (ex: inicialização na edição a partir do banco de dados/Supabase)
  if (typeof rawValue === 'number') {
    if (isNaN(rawValue) || rawValue <= 0) return '';
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(rawValue);
  }

  // Remove tudo que não for dígito (\D)
  const digits = String(rawValue).replace(/\D/g, '');

  if (!digits || Number(digits) === 0) {
    return '';
  }

  // Converte os centavos e formata via Intl.NumberFormat('pt-BR', ...)
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(digits) / 100);
};

/**
 * Converte a string formatada em pt-BR (ex: '1.250,50') para número decimal padrão (ex: 1250.50).
 * Garante retorno de 0 se vazio ou inválido (NaN).
 *
 * @param {string|number} formattedValue - Valor formatado ou número
 * @returns {number} - Valor em ponto flutuante padrão (ex: 1250.5)
 */
export const parseCurrencyToNumber = (formattedValue) => {
  if (formattedValue === null || formattedValue === undefined || formattedValue === '') {
    return 0;
  }
  if (typeof formattedValue === 'number') {
    return isNaN(formattedValue) ? 0 : formattedValue;
  }
  const clean = String(formattedValue).replace(/\./g, '').replace(',', '.').trim();
  const parsed = Number(clean);
  return isNaN(parsed) ? 0 : parsed;
};
