import { apiFetch } from './api'

/** A row of the Route table, from GET /routedistance. */
export interface Route {
  id: number
  routeName: string
  distance: number
  createdAt: string
}

// Any logged-in user
export const getRoutes = () => apiFetch<Route[]>('/routedistance', { auth: true })
export const getRoute = (id: number) => apiFetch<Route>(`/routedistance/${id}`, { auth: true })

// ADMIN only
export const createRoute = (body: { routeName: string; distance: number }) =>
  apiFetch<Route>('/routedistance', { method: 'POST', body, auth: true })
export const updateRoute = (id: number, body: { routeName?: string; distance?: number }) =>
  apiFetch<Route>(`/routedistance/${id}`, { method: 'PATCH', body, auth: true })
export const deleteRoute = (id: number) =>
  apiFetch<Route>(`/routedistance/${id}`, { method: 'DELETE', auth: true })
