import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useUsageLimit } from './useUsageLimit';

describe('useUsageLimit', () => {
  beforeEach(() => {
    // 각 테스트 전 LocalStorage 초기화
    localStorage.clear();
  });

  it('초기 상태가 올바르게 설정된다', () => {
    const { result } = renderHook(() => useUsageLimit());

    expect(result.current.usageCount).toBe(0);
    expect(result.current.maxFreeUsage).toBe(2);
    expect(result.current.remainingUsage).toBe(2);
    expect(result.current.limitReached).toBe(false);
  });

  it('getRemainingUsage()가 남은 횟수를 반환한다', () => {
    const { result } = renderHook(() => useUsageLimit());

    expect(result.current.getRemainingUsage()).toBe(2);
  });

  it('incrementUsage()가 사용 횟수를 증가시킨다', () => {
    const { result } = renderHook(() => useUsageLimit());

    act(() => {
      result.current.incrementUsage();
    });

    expect(result.current.usageCount).toBe(1);
    expect(result.current.remainingUsage).toBe(1);
  });

  it('제한에 도달하면 incrementUsage()가 false를 반환한다', () => {
    const { result } = renderHook(() => useUsageLimit());

    // 2번 사용
    act(() => {
      result.current.incrementUsage();
      result.current.incrementUsage();
    });

    expect(result.current.limitReached).toBe(true);

    // 3번째 시도
    let success;
    act(() => {
      success = result.current.incrementUsage();
    });

    expect(success).toBe(false);
    expect(result.current.usageCount).toBe(2);
  });

  it('isLimitReached()가 제한 도달 여부를 반환한다', () => {
    const { result } = renderHook(() => useUsageLimit());

    expect(result.current.isLimitReached()).toBe(false);

    act(() => {
      result.current.incrementUsage();
      result.current.incrementUsage();
    });

    expect(result.current.isLimitReached()).toBe(true);
  });

  it('resetUsage()가 사용 횟수를 초기화한다', () => {
    const { result } = renderHook(() => useUsageLimit());

    act(() => {
      result.current.incrementUsage();
      result.current.incrementUsage();
    });

    expect(result.current.usageCount).toBe(2);

    act(() => {
      result.current.resetUsage();
    });

    expect(result.current.usageCount).toBe(0);
    expect(result.current.remainingUsage).toBe(2);
    expect(result.current.limitReached).toBe(false);
  });

  it('LocalStorage에 데이터가 저장된다', () => {
    const { result } = renderHook(() => useUsageLimit());

    act(() => {
      result.current.incrementUsage();
    });

    const saved = JSON.parse(localStorage.getItem('web_calculator_usage'));
    expect(saved.usageCount).toBe(1);
  });

  it('페이지 새로고침 후에도 데이터가 유지된다', () => {
    // 첫 번째 훅 인스턴스
    const { result: result1, unmount } = renderHook(() => useUsageLimit());

    act(() => {
      result1.current.incrementUsage();
    });

    expect(result1.current.usageCount).toBe(1);

    // 언마운트 (페이지 떠남 시뮬레이션)
    unmount();

    // 두 번째 훅 인스턴스 (새로고침 시뮬레이션)
    const { result: result2 } = renderHook(() => useUsageLimit());

    expect(result2.current.usageCount).toBe(1);
    expect(result2.current.remainingUsage).toBe(1);
  });

  it('getUsageCount()가 현재 사용 횟수를 반환한다', () => {
    const { result } = renderHook(() => useUsageLimit());

    expect(result.current.getUsageCount()).toBe(0);

    act(() => {
      result.current.incrementUsage();
    });

    expect(result.current.getUsageCount()).toBe(1);
  });
});
