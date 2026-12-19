import type { ApiErrorBody } from '../types'

/**
 * Small wrapper around fetch(). Every request to the Spring Boot API goes through here.
 * - adds "Authorization: Bearer <token>" when the user is logged in
 * - converts error responses into ApiError with the backend message
 */
const TOKEN_KEY = 'velora_token'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string> | null

  constructor(status: number, message: string, fieldErrors: Record<string, string> | null = null) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Called when the server says the token is invalid/expired (401). Set by AuthContext. */
let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export async function request<T>(method: Method, url: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {}
  const token = tokenStorage.get()
  if (token) headers.Authorization = `Bearer ${token}`
  const isForm = body instanceof FormData
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json'

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Sunucuya ulaşılamıyor. Lütfen bağlantınızı ve backend uygulamasını kontrol edin.')
  }

  if (response.status === 204) return undefined as T

  const text = await response.text()
  const data: unknown = text ? safeJson(text) : null

  if (!response.ok) {
    const err = (data ?? {}) as Partial<ApiErrorBody>
    if (response.status === 401 && token && onUnauthorized) onUnauthorized()
    throw new ApiError(response.status, err.message ?? defaultMessage(response.status), err.fieldErrors ?? null)
  }
  return data as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function defaultMessage(status: number): string {
  if (status === 401) return 'Bu işlem için giriş yapmalısınız.'
  if (status === 403) return 'Bu işlem için yetkiniz yok.'
  if (status === 404) return 'Aradığınız kayıt bulunamadı.'
  return 'Beklenmeyen bir hata oluştu.'
}

export const api = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
  put: <T>(url: string, body?: unknown) => request<T>('PUT', url, body),
  patch: <T>(url: string, body?: unknown) => request<T>('PATCH', url, body),
  delete: <T>(url: string) => request<T>('DELETE', url),
}

/** Builds "?a=1&b=2" from an object, skipping empty values. */
export function toQuery(params: Record<string, string | number | boolean | null | undefined>): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
  })
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}
