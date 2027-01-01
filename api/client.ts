/**
 * The one and only HTTP client in the Q-Sense mobile app.
 * OWNER: Role 3. Roles 1 and 4 must route every request through this file.
 *
 * Responsibilities:
 *   - prefixes /api/v1 (§27)
 *   - parses the §28 error envelope into a typed ApiError
 *   - enforces a timeout
 *   - returns raw snake_case DTOs; mapping to camelCase happens in mapping.ts
 */
import { API_BASE_URL, API_PREFIX, API_TIMEOUT_MS } from '@/constants/config';
import { isApiErrorBody, type ApiErrorBody, type ClientErrorCode, type ErrorCode } from '@/types';

export class ApiError extends Error {
  readonly code: ErrorCode | ClientErrorCode | string;
  readonly httpStatus: number | null;

  constructor(code: string, message: string, httpStatus: number | null = null) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

const buildUrl = (path: string, params?: QueryParams) => {
  const url = `${API_BASE_URL}${API_PREFIX}${path}`;
  if (!params) return url;
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&');
  return query ? `${url}?${query}` : url;
};

interface RequestOptions {
  method?: 'GET' | 'POST';
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', params, body, signal } = options;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', () => controller.abort());
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (cause) {
    clearTimeout(timeout);
    if (controller.signal.aborted) {
      throw new ApiError('TIMEOUT', 'The server took too long to answer.');
    }
    throw new ApiError('NETWORK_ERROR', 'Could not reach the Q-Sense server.');
  }
  clearTimeout(timeout);

  const raw = await response.text();
  let parsed: unknown = null;
  if (raw.length > 0) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new ApiError('BAD_RESPONSE', 'The server sent something this app cannot read.', response.status);
    }
  }

  if (!response.ok) {
    if (isApiErrorBody(parsed)) {
      const { code, message } = (parsed as ApiErrorBody).error;
      throw new ApiError(code, message, response.status);
    }
    throw new ApiError('INTERNAL_ERROR', `Request failed (HTTP ${response.status}).`, response.status);
  }

  return parsed as T;
}

export const api = {
  get: <T>(path: string, params?: QueryParams, signal?: AbortSignal) =>
    request<T>(path, { method: 'GET', params, signal }),
  post: <T>(path: string, body: unknown, signal?: AbortSignal) =>
    request<T>(path, { method: 'POST', body, signal }),
};
