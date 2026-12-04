import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { apiClient } from '../api/client';
import { apiErrorMessage as errorMessage } from '../../../shared/api';
export { apiErrorMessage as errorMessage } from '../../../shared/api';

/** Refresh in place, abort stale requests, and only fetch while this screen is focused. */
export function useApiResource<T = any>(path: string | null) {
  const [resource, setResource] = useState<{
    path: string | null;
    data: T | null;
    loading: boolean;
    error: string | null;
  }>({ path, data: null, loading: !!path, error: null });
  const refresh = useRef<(() => void) | null>(null);
  const reload = useCallback(() => refresh.current?.(), []);
  useFocusEffect(
    useCallback(() => {
      let request: AbortController | null = null;
      const load = () => {
        request?.abort();
        const controller = new AbortController();
        request = controller;
        setResource((previous) => ({
          path,
          data: previous.path === path ? previous.data : null,
          loading: !!path,
          error: null,
        }));
        if (path)
          apiClient
            .get<T>(path, { signal: controller.signal })
            .then((response) => {
              if (!controller.signal.aborted)
                setResource({ path, data: response.data, loading: false, error: null });
            })
            .catch((cause) => {
              if (!controller.signal.aborted)
                setResource((previous) => ({
                  ...previous,
                  loading: false,
                  error: errorMessage(cause),
                }));
            });
      };
      refresh.current = load;
      load();
      return () => {
        refresh.current = null;
        request?.abort();
      };
    }, [path]),
  );
  const current = resource.path === path ? resource : { data: null, loading: !!path, error: null };
  return {
    data: current.data,
    loading: current.loading && current.data === null,
    refreshing: current.loading && current.data !== null,
    error: current.error,
    reload,
  };
}
