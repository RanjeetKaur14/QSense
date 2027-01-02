/**
 * One async-request hook for the whole app. OWNER: Role 3.
 * Roles 1 and 4 should use this rather than writing their own loading flags.
 *
 * Gives every screen the same three states: loading, error, data.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  error: unknown;
  isLoading: boolean;
  /** True only on a manual refresh, so the screen can keep showing stale data. */
  isRefreshing: boolean;
  refresh: () => void;
}

export function useAsync<T>(
  run: (signal: AbortSignal) => Promise<T>,
  deps: unknown[],
  options: { enabled?: boolean } = {},
): AsyncState<T> {
  const { enabled = true } = options;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [nonce, setNonce] = useState(0);
  const runRef = useRef(run);
  runRef.current = run;

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }
    const controller = new AbortController();
    let alive = true;

    if (nonce === 0) setIsLoading(true);
    else setIsRefreshing(true);

    runRef
      .current(controller.signal)
      .then((result) => {
        if (!alive) return;
        setData(result);
        setError(null);
      })
      .catch((cause) => {
        if (!alive || controller.signal.aborted) return;
        setError(cause);
      })
      .finally(() => {
        if (!alive) return;
        setIsLoading(false);
        setIsRefreshing(false);
      });

    return () => {
      alive = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce, enabled]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return { data, error, isLoading, isRefreshing, refresh };
}
