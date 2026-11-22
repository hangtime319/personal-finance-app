import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCurrencyInput, parseCurrencyToNumber } from '../src/utils/formatters.js';

test('formatCurrencyInput - Formatação de centavos em tempo real', () => {
  // Cenários do prompt: '1' -> '0,01', '12' -> '0,12', '125050' -> '1.250,50'
  assert.equal(formatCurrencyInput('1'), '0,01');
  assert.equal(formatCurrencyInput('12'), '0,12');
  assert.equal(formatCurrencyInput('125'), '1,25');
  assert.equal(formatCurrencyInput('1250'), '12,50');
  assert.equal(formatCurrencyInput('125050'), '1.250,50');
  assert.equal(formatCurrencyInput('123456789'), '1.234.567,89');
});

test('formatCurrencyInput - Tratamento de valores vazios, zeros e caracteres especiais', () => {
  assert.equal(formatCurrencyInput(''), '');
  assert.equal(formatCurrencyInput(null), '');
  assert.equal(formatCurrencyInput(undefined), '');
  assert.equal(formatCurrencyInput('0'), '');
  assert.equal(formatCurrencyInput('0,0'), '');
  assert.equal(formatCurrencyInput('0,00'), '');
  assert.equal(formatCurrencyInput('abc'), '');
  assert.equal(formatCurrencyInput('R$ 1.250,50'), '1.250,50');
});

test('formatCurrencyInput - Inicialização com valores numéricos (modo edição)', () => {
  assert.equal(formatCurrencyInput(1250.5), '1.250,50');
  assert.equal(formatCurrencyInput(25.5), '25,50');
  assert.equal(formatCurrencyInput(0.01), '0,01');
  assert.equal(formatCurrencyInput(100), '100,00');
  assert.equal(formatCurrencyInput(0), '');
  assert.equal(formatCurrencyInput(NaN), '');
});

test('parseCurrencyToNumber - Conversão de string formatada pt-BR para número decimal', () => {
  assert.equal(parseCurrencyToNumber('1.250,50'), 1250.5);
  assert.equal(parseCurrencyToNumber('0,01'), 0.01);
  assert.equal(parseCurrencyToNumber('0,12'), 0.12);
  assert.equal(parseCurrencyToNumber('100,00'), 100);
  assert.equal(parseCurrencyToNumber('1.234.567,89'), 1234567.89);
  assert.equal(parseCurrencyToNumber(''), 0);
  assert.equal(parseCurrencyToNumber(null), 0);
  assert.equal(parseCurrencyToNumber(undefined), 0);
  assert.equal(parseCurrencyToNumber('abc'), 0);
  assert.equal(parseCurrencyToNumber(1250.5), 1250.5);
});
