import { describe, it, expect } from 'vitest';
import { calculate, validateInput, validateAllInputs } from './calculator';

describe('validateInput', () => {
  it('유효한 숫자를 통과시킨다', () => {
    expect(validateInput(10, 'test')).toEqual({ valid: true, value: 10, error: null });
    expect(validateInput('5', 'test')).toEqual({ valid: true, value: 5, error: null });
    expect(validateInput(0, 'test')).toEqual({ valid: true, value: 0, error: null });
    expect(validateInput(-5, 'test')).toEqual({ valid: true, value: -5, error: null });
  });

  it('null/undefined/빈문자열을 거부한다', () => {
    expect(validateInput(null, 'test').valid).toBe(false);
    expect(validateInput(undefined, 'test').valid).toBe(false);
    expect(validateInput('', 'test').valid).toBe(false);
  });

  it('숫자가 아닌 값을 거부한다', () => {
    expect(validateInput('abc', 'test').valid).toBe(false);
    expect(validateInput('12abc', 'test').valid).toBe(false);
  });

  it('무한대를 거부한다', () => {
    expect(validateInput(Infinity, 'test').valid).toBe(false);
    expect(validateInput(-Infinity, 'test').valid).toBe(false);
  });
});

describe('validateAllInputs', () => {
  it('모든 유효한 입력을 통과시킨다', () => {
    const result = validateAllInputs(1, 2, 3);
    expect(result.valid).toBe(true);
    expect(result.values).toEqual([1, 2, 3]);
    expect(result.errors).toEqual([]);
  });

  it('하나라도 유효하지 않으면 실패한다', () => {
    const result = validateAllInputs(1, 'abc', 3);
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
  });
});

describe('calculate', () => {
  it('(input1 * input2) + input3 공식으로 계산한다', () => {
    // (2 * 3) + 4 = 10
    expect(calculate(2, 3, 4)).toEqual({ success: true, result: 10, errors: [] });

    // (5 * 5) + 0 = 25
    expect(calculate(5, 5, 0)).toEqual({ success: true, result: 25, errors: [] });

    // (10 * 0) + 5 = 5
    expect(calculate(10, 0, 5)).toEqual({ success: true, result: 5, errors: [] });

    // (-2 * 3) + 10 = 4
    expect(calculate(-2, 3, 10)).toEqual({ success: true, result: 4, errors: [] });
  });

  it('소수점 계산을 처리한다', () => {
    // (1.5 * 2) + 0.5 = 3.5
    const result = calculate(1.5, 2, 0.5);
    expect(result.success).toBe(true);
    expect(result.result).toBeCloseTo(3.5);
  });

  it('유효하지 않은 입력에 대해 에러를 반환한다', () => {
    const result = calculate('abc', 2, 3);
    expect(result.success).toBe(false);
    expect(result.result).toBe(null);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it('문자열 숫자를 올바르게 처리한다', () => {
    // ('2' * '3') + '4' = 10
    expect(calculate('2', '3', '4')).toEqual({ success: true, result: 10, errors: [] });
  });

  // 엣지 케이스 테스트
  describe('엣지 케이스', () => {
    it('음수 입력을 올바르게 처리한다', () => {
      // (-5 * -3) + (-2) = 15 - 2 = 13
      expect(calculate(-5, -3, -2)).toEqual({ success: true, result: 13, errors: [] });

      // (-10 * 2) + 5 = -20 + 5 = -15
      expect(calculate(-10, 2, 5)).toEqual({ success: true, result: -15, errors: [] });
    });

    it('소수점 입력을 올바르게 처리한다', () => {
      // (0.1 * 0.2) + 0.3 ≈ 0.32
      const result = calculate(0.1, 0.2, 0.3);
      expect(result.success).toBe(true);
      expect(result.result).toBeCloseTo(0.32);

      // (3.14 * 2) + 1.5 = 6.28 + 1.5 = 7.78
      const result2 = calculate(3.14, 2, 1.5);
      expect(result2.success).toBe(true);
      expect(result2.result).toBeCloseTo(7.78);
    });

    it('0 입력을 올바르게 처리한다', () => {
      // (0 * 100) + 50 = 50
      expect(calculate(0, 100, 50)).toEqual({ success: true, result: 50, errors: [] });

      // (100 * 0) + 0 = 0
      expect(calculate(100, 0, 0)).toEqual({ success: true, result: 0, errors: [] });
    });

    it('큰 숫자를 처리한다', () => {
      // (1000000 * 1000) + 999 = 1000000999
      const result = calculate(1000000, 1000, 999);
      expect(result.success).toBe(true);
      expect(result.result).toBe(1000000999);
    });

    it('빈 입력값을 거부한다', () => {
      const result = calculate('', 2, 3);
      expect(result.success).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('모든 입력이 빈 값일 때 모든 에러를 반환한다', () => {
      const result = calculate('', '', '');
      expect(result.success).toBe(false);
      expect(result.errors.length).toBe(3);
    });

    it('공백 문자열을 거부한다', () => {
      const result = calculate('  ', 2, 3);
      expect(result.success).toBe(false);
    });
  });
});
