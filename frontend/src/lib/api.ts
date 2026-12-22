const defaultApiBase =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://127.0.0.1:8000/api/v1'
    : '/api/v1';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || defaultApiBase;

const ADMIN_TOKEN_KEY = 've_usa_admin_token';
const CITIZEN_TOKEN_KEY = 've_usa_citizen_token';

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export function getCitizenToken(): string | null {
  return localStorage.getItem(CITIZEN_TOKEN_KEY);
}

export function setCitizenToken(token: string | null): void {
  if (token) {
    localStorage.setItem(CITIZEN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(CITIZEN_TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfter?: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>,
    code?: string,
    retryAfter?: number,
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

interface RequestOptions extends RequestInit {
  auth?: boolean | 'admin' | 'citizen';
}

export async function apiRequest<T = any>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, headers = {}, body, ...rest } = options;
  const isFormData = body instanceof FormData;

  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(headers as Record<string, string>),
  };

  if (auth === 'citizen') {
    const token = getCitizenToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  } else if (auth === true || auth === 'admin') {
    const token = getAdminToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: finalHeaders,
    body,
  });

  if (res.status === 204) {
    return {} as T;
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstFieldErr = data?.errors
      ? (Object.values(data.errors)[0] as string[] | undefined)?.[0]
      : undefined;
    throw new ApiError(
      firstFieldErr || data?.message || `HTTP Error ${res.status}`,
      res.status,
      data?.errors,
      data?.code,
      data?.retry_after,
    );
  }

  return data as T;
}

export async function downloadAuthenticatedBlob(path: string, filename: string): Promise<void> {
  const token = getAdminToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    throw new ApiError(`Download failed (${res.status})`, res.status);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
