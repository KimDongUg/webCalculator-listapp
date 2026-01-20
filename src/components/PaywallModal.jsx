import { useEffect, useRef, useCallback, useMemo } from 'react';

const PAYMENT_URL = import.meta.env.VITE_PAYMENT_URL || 'https://example.com/payment';

function PaywallModal({ onReset }) {
  const modalRef = useRef(null);
  const payButtonRef = useRef(null);

  // 혜택 목록 (메모이제이션)
  const benefits = useMemo(() => [
    { icon: '✨', text: '무제한 계산 이용' },
    { icon: '⚡', text: '더 빠른 계산 속도' },
    { icon: '📊', text: '계산 히스토리 저장' },
    { icon: '💾', text: '결과 내보내기 기능' },
  ], []);

  // 결제 버튼 클릭 핸들러 (메모이제이션)
  const handlePayment = useCallback(() => {
    window.open(PAYMENT_URL, '_blank', 'noopener,noreferrer');
  }, []);

  // 키보드 트랩 - 모달 내에서만 포커스 이동
  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      const focusableElements = modalRef.current?.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );

      if (!focusableElements || focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  }, []);

  // 모달 열릴 때 결제 버튼에 포커스
  useEffect(() => {
    // 포커스를 결제 버튼으로 이동
    payButtonRef.current?.focus();

    // body 스크롤 방지
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="paywall-title"
      aria-describedby="paywall-description"
      onKeyDown={handleKeyDown}
    >
      {/* 반투명 배경 */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        aria-hidden="true"
      />

      {/* 모달 카드 */}
      <div
        ref={modalRef}
        className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-slide-up"
      >
        {/* 상단 그라데이션 헤더 */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-8 text-center">
          <div
            className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4"
            aria-hidden="true"
          >
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h2
            id="paywall-title"
            className="text-2xl font-bold text-white mb-2"
          >
            무료 체험이 종료되었습니다
          </h2>
          <p
            id="paywall-description"
            className="text-purple-100"
          >
            프리미엄으로 업그레이드하고 무제한으로 이용하세요
          </p>
        </div>

        {/* 혜택 목록 */}
        <div className="px-6 py-6">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            프리미엄 혜택
          </h3>
          <ul className="space-y-3" role="list" aria-label="프리미엄 혜택 목록">
            {benefits.map((benefit, index) => (
              <li
                key={index}
                className="flex items-center gap-3 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <span className="text-xl" aria-hidden="true">{benefit.icon}</span>
                <span className="text-gray-700">{benefit.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 가격 및 버튼 */}
        <div className="px-6 pb-6">
          <div className="bg-gray-50 rounded-xl p-4 mb-4 text-center">
            <p className="text-sm text-gray-500 mb-1">월간 구독</p>
            <p className="text-3xl font-bold text-gray-900">
              ₩9,900
              <span className="text-base font-normal text-gray-500">/월</span>
            </p>
          </div>

          <button
            ref={payButtonRef}
            onClick={handlePayment}
            aria-label="프리미엄 구독하기 - 월 9,900원"
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-indigo-600
              text-white font-semibold rounded-xl
              hover:from-purple-700 hover:to-indigo-700
              transform hover:scale-[1.02] active:scale-[0.98]
              transition-all duration-200 shadow-lg hover:shadow-xl
              focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
          >
            프리미엄 구독하기
          </button>

          <p className="text-center text-xs text-gray-400 mt-4">
            언제든지 구독을 취소할 수 있습니다
          </p>

          {/* 다시 체험하기 버튼 */}
          {onReset && (
            <button
              onClick={onReset}
              aria-label="무료 체험 다시 시작하기"
              className="w-full mt-4 text-sm text-gray-500 hover:text-gray-700
                underline font-medium
                focus:outline-none focus:ring-2 focus:ring-gray-400 rounded"
            >
              무료 체험 다시 해보기
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default PaywallModal;
