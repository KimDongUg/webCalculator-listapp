import { useState, useCallback, useMemo } from 'react';
import { calculate } from '../utils/calculator';
import { useUsageLimit } from '../hooks/useUsageLimit';
import PaywallModal from './PaywallModal';

function Calculator() {
  // 입력값 상태
  const [inputs, setInputs] = useState({
    input1: '',
    input2: '',
    input3: '',
  });

  // 에러 상태
  const [errors, setErrors] = useState({});

  // 결과 상태
  const [result, setResult] = useState(null);

  // 로딩 상태
  const [isLoading, setIsLoading] = useState(false);

  // 에러 애니메이션 상태
  const [shakeField, setShakeField] = useState(null);

  // 사용량 제한 훅
  const {
    remainingUsage,
    limitReached,
    incrementUsage,
    resetUsage,
  } = useUsageLimit();

  // 입력 필드 설정 (메모이제이션)
  const inputFields = useMemo(() => [
    { field: 'input1', label: '입력값 1', placeholder: '첫 번째 숫자' },
    { field: 'input2', label: '입력값 2', placeholder: '두 번째 숫자' },
    { field: 'input3', label: '입력값 3', placeholder: '세 번째 숫자' },
  ], []);

  // 단일 필드 유효성 검사 (메모이제이션)
  const validateField = useCallback((field, value) => {
    const index = ['input1', 'input2', 'input3'].indexOf(field) + 1;

    if (value === '') {
      return `입력값 ${index}은(는) 필수입니다.`;
    }
    if (isNaN(Number(value))) {
      return `유효한 숫자를 입력하세요.`;
    }
    return null;
  }, []);

  // 입력값 변경 핸들러 (메모이제이션)
  const handleInputChange = useCallback((field) => (e) => {
    const value = e.target.value;
    setInputs(prev => ({ ...prev, [field]: value }));

    // 실시간 유효성 검사 (값이 있을 때만)
    if (value !== '') {
      const error = validateField(field, value);
      setErrors(prev => ({ ...prev, [field]: error }));
    } else {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  }, [validateField]);

  // 포커스 벗어날 때 검증 (메모이제이션)
  const handleBlur = useCallback((field) => () => {
    setInputs(prev => {
      const value = prev[field];
      const error = validateField(field, value);
      setErrors(prevErrors => ({ ...prevErrors, [field]: error }));

      // 에러가 있으면 shake 애니메이션
      if (error) {
        setShakeField(field);
        setTimeout(() => setShakeField(null), 500);
      }
      return prev;
    });
  }, [validateField]);

  // Enter 키 핸들러 (메모이제이션)
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !isLoading && !limitReached) {
      handleCalculate();
    }
  }, [isLoading, limitReached]);

  // 모든 입력 필드 유효성 검사
  const validateInputs = useCallback(() => {
    const newErrors = {};
    let firstErrorField = null;

    ['input1', 'input2', 'input3'].forEach((field) => {
      const error = validateField(field, inputs[field]);
      if (error) {
        newErrors[field] = error;
        if (!firstErrorField) firstErrorField = field;
      }
    });

    setErrors(newErrors);

    // 첫 번째 에러 필드에 shake 애니메이션
    if (firstErrorField) {
      setShakeField(firstErrorField);
      setTimeout(() => setShakeField(null), 500);
    }

    return Object.keys(newErrors).length === 0;
  }, [inputs, validateField]);

  // 계산 실행 (메모이제이션)
  const handleCalculate = useCallback(async () => {
    if (!validateInputs()) {
      return;
    }

    if (limitReached) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    // 계산 시뮬레이션
    await new Promise(resolve => setTimeout(resolve, 500));

    const calcResult = calculate(inputs.input1, inputs.input2, inputs.input3);

    if (calcResult.success) {
      incrementUsage();
      setResult({
        success: true,
        value: calcResult.result,
      });
    } else {
      setResult({
        success: false,
        errors: calcResult.errors,
      });
    }

    setIsLoading(false);
  }, [inputs, limitReached, validateInputs, incrementUsage]);

  // 초기화 (메모이제이션)
  const handleReset = useCallback(() => {
    setInputs({ input1: '', input2: '', input3: '' });
    setErrors({});
    setResult(null);
  }, []);

  // 결과 메시지 (메모이제이션)
  const resultMessage = useMemo(() => {
    if (!result) return null;
    if (result.success) {
      return `계산 결과: ${result.value.toLocaleString()}`;
    }
    return `계산 실패: ${result.errors.join(', ')}`;
  }, [result]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-lg mx-auto">
        {/* 헤더 */}
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            Web Calculator
          </h1>
          <p className="text-gray-600" aria-label="계산 공식 설명">
            (입력값1 × 입력값2) + 입력값3
          </p>
        </header>

        {/* 메인 카드 */}
        <main
          className="bg-white rounded-2xl shadow-xl p-6 md:p-8"
          role="main"
          aria-label="계산기"
        >
          {/* 남은 횟수 표시 */}
          <div
            className={`mb-6 p-3 rounded-lg text-center animate-fade-in ${
              limitReached
                ? 'bg-red-50 text-red-700'
                : 'bg-blue-50 text-blue-700'
            }`}
            role="status"
            aria-live="polite"
            aria-label={limitReached ? '무료 체험 종료' : `남은 무료 횟수 ${remainingUsage}회`}
          >
            {limitReached ? (
              <span className="font-medium">
                무료 체험이 종료되었습니다
              </span>
            ) : (
              <span>
                무료 체험 <span className="font-bold">{remainingUsage}회</span> 남음
              </span>
            )}
          </div>

          {/* 입력 필드들 */}
          <div className="space-y-4 mb-6" role="group" aria-label="계산 입력값">
            {inputFields.map(({ field, label, placeholder }) => (
              <div key={field} className={shakeField === field ? 'animate-shake' : ''}>
                <label
                  htmlFor={field}
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  {label}
                  <span className="text-red-500 ml-1" aria-hidden="true">*</span>
                </label>
                <input
                  id={field}
                  type="number"
                  inputMode="decimal"
                  value={inputs[field]}
                  onChange={handleInputChange(field)}
                  onBlur={handleBlur(field)}
                  onKeyDown={handleKeyDown}
                  placeholder={placeholder}
                  disabled={limitReached}
                  aria-required="true"
                  aria-invalid={!!errors[field]}
                  aria-describedby={errors[field] ? `${field}-error` : undefined}
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200
                    ${errors[field]
                      ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                      : 'border-gray-300 focus:ring-blue-500 focus:border-blue-500'
                    }
                    ${limitReached ? 'bg-gray-100 cursor-not-allowed opacity-60' : 'bg-white'}
                    focus:outline-none focus:ring-2 focus:ring-offset-1
                  `}
                />
                {errors[field] && (
                  <p
                    id={`${field}-error`}
                    className="mt-1 text-sm text-red-600 animate-fade-in"
                    role="alert"
                  >
                    {errors[field]}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* 버튼 그룹 */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6" role="group" aria-label="계산 버튼">
            <button
              onClick={handleCalculate}
              disabled={isLoading || limitReached}
              aria-busy={isLoading}
              aria-label={isLoading ? '계산 중' : '계산하기'}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold text-white
                transition-all duration-200 flex items-center justify-center
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                ${isLoading || limitReached
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:scale-[0.98]'
                }
              `}
            >
              {isLoading ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  계산 중...
                </>
              ) : (
                '계산하기'
              )}
            </button>
            <button
              onClick={handleReset}
              disabled={isLoading}
              aria-label="입력값 초기화"
              className="sm:w-auto py-3 px-6 rounded-lg font-semibold
                text-gray-700 bg-gray-100 hover:bg-gray-200
                transition-all duration-200 active:scale-[0.98]
                focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed"
            >
              초기화
            </button>
          </div>

          {/* 결과 표시 영역 */}
          {result && (
            <div
              className={`p-4 rounded-lg animate-slide-up ${
                result.success
                  ? 'bg-green-50 border border-green-200 animate-pulse-success'
                  : 'bg-red-50 border border-red-200'
              }`}
              role="alert"
              aria-live="assertive"
              aria-label={resultMessage}
            >
              {result.success ? (
                <div className="text-center">
                  <p className="text-sm text-green-600 mb-1">계산 결과</p>
                  <p className="text-3xl font-bold text-green-700">
                    {result.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-green-500 mt-2">
                    성공적으로 계산되었습니다
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-red-700 font-medium mb-1">계산 실패</p>
                  <ul className="text-sm text-red-600" role="list">
                    {result.errors.map((err, idx) => (
                      <li key={idx}>• {err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </main>

        {/* 개발용 리셋 버튼 - 페이월 미표시 시에만 */}
        {import.meta.env.DEV && !limitReached && (
          <div className="mt-4 text-center">
            <button
              onClick={resetUsage}
              aria-label="개발용 사용 횟수 초기화"
              className="text-sm text-gray-500 hover:text-gray-700 underline
                focus:outline-none focus:ring-2 focus:ring-gray-400 rounded"
            >
              [DEV] 사용 횟수 초기화
            </button>
          </div>
        )}
      </div>

      {/* 페이월 모달 */}
      {limitReached && <PaywallModal onReset={resetUsage} />}
    </div>
  );
}

export default Calculator;
