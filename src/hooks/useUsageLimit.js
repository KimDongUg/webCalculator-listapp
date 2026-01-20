import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'web_calculator_usage';
const MAX_FREE_USAGE = 2;

/**
 * LocalStorage 사용 가능 여부 확인
 * 시크릿 모드나 저장소 비활성화 상태 감지
 */
function isStorageAvailable() {
  try {
    const testKey = '__storage_test__';
    localStorage.setItem(testKey, testKey);
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 저장된 사용량 데이터 불러오기
 */
function loadUsageData() {
  if (!isStorageAvailable()) {
    return null;
  }

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return null;
    }
    return JSON.parse(data);
  } catch (e) {
    return null;
  }
}

/**
 * 사용량 데이터 저장
 */
function saveUsageData(data) {
  if (!isStorageAvailable()) {
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 초기 사용량 데이터 생성
 */
function createInitialData() {
  return {
    usageCount: 0,
    maxFreeUsage: MAX_FREE_USAGE,
    firstUsageTime: null,
    lastUsageTime: null,
  };
}

/**
 * 무료 체험 횟수 제한 관리 훅
 * @returns {Object} 사용량 관리 기능들
 */
export function useUsageLimit() {
  const [usageData, setUsageData] = useState(() => {
    const saved = loadUsageData();
    return saved || createInitialData();
  });

  const [storageAvailable, setStorageAvailable] = useState(true);

  // 컴포넌트 마운트 시 저장소 상태 확인
  useEffect(() => {
    setStorageAvailable(isStorageAvailable());
  }, []);

  // usageData 변경 시 LocalStorage에 저장
  useEffect(() => {
    if (storageAvailable) {
      saveUsageData(usageData);
    }
  }, [usageData, storageAvailable]);

  /**
   * 남은 무료 횟수 조회
   */
  const getRemainingUsage = useCallback(() => {
    const remaining = usageData.maxFreeUsage - usageData.usageCount;
    return Math.max(0, remaining);
  }, [usageData.maxFreeUsage, usageData.usageCount]);

  /**
   * 사용 횟수 증가
   * @returns {boolean} 성공 여부 (제한 도달 시 false)
   */
  const incrementUsage = useCallback(() => {
    if (usageData.usageCount >= usageData.maxFreeUsage) {
      return false;
    }

    const now = Date.now();
    setUsageData(prev => ({
      ...prev,
      usageCount: prev.usageCount + 1,
      firstUsageTime: prev.firstUsageTime || now,
      lastUsageTime: now,
    }));

    return true;
  }, [usageData.usageCount, usageData.maxFreeUsage]);

  /**
   * 제한 도달 여부 확인
   */
  const isLimitReached = useCallback(() => {
    return usageData.usageCount >= usageData.maxFreeUsage;
  }, [usageData.usageCount, usageData.maxFreeUsage]);

  /**
   * 횟수 초기화 (개발/테스트용)
   */
  const resetUsage = useCallback(() => {
    const initialData = createInitialData();
    setUsageData(initialData);
  }, []);

  /**
   * 현재 사용 횟수 조회
   */
  const getUsageCount = useCallback(() => {
    return usageData.usageCount;
  }, [usageData.usageCount]);

  return {
    // 상태
    usageCount: usageData.usageCount,
    maxFreeUsage: usageData.maxFreeUsage,
    remainingUsage: getRemainingUsage(),
    limitReached: isLimitReached(),
    storageAvailable,

    // 함수
    getRemainingUsage,
    incrementUsage,
    isLimitReached,
    resetUsage,
    getUsageCount,
  };
}

export default useUsageLimit;
