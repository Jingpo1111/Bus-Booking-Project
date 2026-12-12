import { apiFetch } from './api'

/** What POST /auth/login returns. */
export interface LoginResponse {
  accessToken: string
  /** Seconds until the token expires. */
  expiresIn: number
}

/** Matches RegisterDto on the backend. */
export interface RegisterData {
  username: string
  email: string
  password: string
}

export interface RegisterResponse {
  id: number
  email: string
  createdAt: string
}

/** Role names from the backend Role table. */
export type UserRole = 'ADMIN' | 'MEMBER'

/** What GET /auth/me returns (the backend AuthUser type). */
export interface CurrentUser {
  id: number
  email: string
  username: string | null
  createdAt: string
  role: { name: UserRole | string }
}

export function login(email: string, password: string) {
  return apiFetch<LoginResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function register(data: RegisterData) {
  return apiFetch<RegisterResponse>('/auth/register', {
    method: 'POST',
    body: data,
  })
}

/** The signed-in user, read from the saved token. */
export function getMe() {
  return apiFetch<CurrentUser>('/auth/me', { auth: true })
}
