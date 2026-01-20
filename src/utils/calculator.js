/**
 * 입력값 유효성 검증
 * @param {*} value - 검증할 값
 * @param {string} name - 입력값 이름 (에러 메시지용)
 * @returns {{ valid: boolean, value: number, error: string|null }}
 */
export function validateInput(value, name) {
  // null/undefined 체크
  if (value === null || value === undefined || value === '') {
    return { valid: false, value: null, error: `${name}은(는) 필수 입력값입니다.` };
  }

  // 문자열인 경우 공백만 있는지 체크
  if (typeof value === 'string' && value.trim() === '') {
    return { valid: false, value: null, error: `${name}은(는) 필수 입력값입니다.` };
  }

  // 숫자 변환
  const num = Number(value);

  // NaN 체크
  if (isNaN(num)) {
    return { valid: false, value: null, error: `${name}은(는) 유효한 숫자여야 합니다.` };
  }

  // 무한대 체크
  if (!isFinite(num)) {
    return { valid: false, value: null, error: `${name}은(는) 유한한 숫자여야 합니다.` };
  }

  return { valid: true, value: num, error: null };
}

/**
 * 모든 입력값 검증
 * @param {*} input1
 * @param {*} input2
 * @param {*} input3
 * @returns {{ valid: boolean, values: number[]|null, errors: string[] }}
 */
export function validateAllInputs(input1, input2, input3) {
  const errors = [];
  const values = [];

  const validations = [
    validateInput(input1, '입력값 1'),
    validateInput(input2, '입력값 2'),
    validateInput(input3, '입력값 3'),
  ];

  for (const result of validations) {
    if (!result.valid) {
      errors.push(result.error);
    } else {
      values.push(result.value);
    }
  }

  if (errors.length > 0) {
    return { valid: false, values: null, errors };
  }

  return { valid: true, values, errors: [] };
}

/**
 * 계산 수행
 * 공식: result = (input1 * input2) + input3
 * @param {number} input1
 * @param {number} input2
 * @param {number} input3
 * @returns {{ success: boolean, result: number|null, errors: string[] }}
 */
export function calculate(input1, input2, input3) {
  // 입력값 검증
  const validation = validateAllInputs(input1, input2, input3);

  if (!validation.valid) {
    return { success: false, result: null, errors: validation.errors };
  }

  const [val1, val2, val3] = validation.values;

  // 계산 수행: (input1 * input2) + input3
  const result = (val1 * val2) + val3;

  // 결과값 유효성 체크
  if (!isFinite(result)) {
    return { success: false, result: null, errors: ['계산 결과가 너무 크거나 유효하지 않습니다.'] };
  }

  return { success: true, result, errors: [] };
}
