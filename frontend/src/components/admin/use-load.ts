'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { adminApi, errorMessage } from '@/lib/admin-api';

/** Loads admin data. Earlier data stays visible while a newer request is running. */
export function useLoad<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    if (path === null) return;
    const request = ++latest.current;
    try {
      const result = await adminApi.get<T>(path);
      if (request !== latest.current) return;
      setData(result);
      setError(null);
    } catch (reason) {
      if (request === latest.current) setError(errorMessage(reason));
    }
  }, [path]);

  useEffect(() => {
    void reload();
    return () => {
      latest.current++;
    };
  }, [reload]);

  return { data, error, reload };
}
