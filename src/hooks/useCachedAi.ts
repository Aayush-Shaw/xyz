"use client";

import { useEffect, useRef, useState } from "react";

type CachedAiState<T> = {
  forKey: string;
  forRefresh: number;
  data: T | null;
  hasError: boolean;
};

const clearCallbacks = new Set<() => void>();

export function createAiCache<T>(): Map<string, T> {
  const map = new Map<string, T>();
  clearCallbacks.add(() => {
    map.clear();
  });
  return map;
}

export function clearCachedAi(): void {
  for (const clear of clearCallbacks) {
    clear();
  }
}

export function useCachedAi<T>(
  cache: Map<string, T>,
  cacheKey: string | null,
  load: () => Promise<T>,
): {
  data: T | null;
  isLoading: boolean;
  hasError: boolean;
  refresh: () => void;
} {
  const loadRef = useRef(load);
  const [refreshCount, setRefreshCount] = useState(0);
  const [state, setState] = useState<CachedAiState<T> | null>(null);

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  const cachedValue = cacheKey !== null ? cache.get(cacheKey) : undefined;
  const hasCache = cachedValue !== undefined;

  const isSettled =
    cacheKey !== null &&
    state !== null &&
    state.forKey === cacheKey &&
    state.forRefresh === refreshCount;
  const isLoading = cacheKey !== null && !hasCache && !isSettled;

  useEffect(() => {
    if (!cacheKey || hasCache) {
      return;
    }

    let isCancelled = false;

    loadRef
      .current()
      .then((value) => {
        if (isCancelled) {
          return;
        }
        cache.set(cacheKey, value);
        setState({
          forKey: cacheKey,
          forRefresh: refreshCount,
          data: value,
          hasError: false,
        });
      })
      .catch(() => {
        if (isCancelled) {
          return;
        }
        setState({
          forKey: cacheKey,
          forRefresh: refreshCount,
          data: null,
          hasError: true,
        });
      });

    return () => {
      isCancelled = true;
    };
  }, [cache, cacheKey, hasCache, refreshCount]);

  function refresh() {
    if (!cacheKey || isLoading) {
      return;
    }
    cache.delete(cacheKey);
    setRefreshCount((prev) => prev + 1);
  }

  return {
    data: hasCache ? cachedValue : isSettled ? state.data : null,
    isLoading,
    hasError: isSettled ? state.hasError : false,
    refresh,
  };
}
