import { describe, expect, it } from 'vitest';
import { calculatePhoneExpression } from '@/components/experience/phone-system';

describe('phone calculator arithmetic', () => {
  it.each([
    ['7+5', 12],
    ['2+3×4', 14],
    ['(2+3)×4', 20],
    ['−12÷3', -4],
    ['0.1+0.2', 0.3],
    ['200×15%', 30],
    ['1e-7×10', 0.000001],
  ])('evaluates %s with numeric precedence', (expression, result) => {
    expect(calculatePhoneExpression(expression)).toBe(result);
  });

  it.each(['', '3÷0', '2+', '(2+3', '2(3)', 'Infinity', 'alert(1)', '1;2'])(
    'rejects invalid or non-finite input %s',
    (expression) => {
      expect(() => calculatePhoneExpression(expression)).toThrow();
    }
  );
});
