import { describe, expect, it } from 'vitest';
import { digitsOnly, formatDigits, formatMoney } from '../format';

describe('formato de montos', () => {
  it('formatea pesos chilenos con separador de miles', () => {
    expect(formatMoney(1500000)).toBe('$1.500.000');
    expect(formatMoney(2499.6)).toBe('$2.500');
  });

  it('deja solo dígitos y quita ceros a la izquierda', () => {
    expect(digitsOnly('$ 01.500')).toBe('1500');
    expect(digitsOnly('9'.repeat(20))).toHaveLength(12);
  });

  it('muestra los dígitos con puntos y vacío si es 0', () => {
    expect(formatDigits('1500000')).toBe('1.500.000');
    expect(formatDigits('')).toBe('');
  });
});
