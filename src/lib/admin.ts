// Single source of truth for the admin account. Server-side checks (middleware,
// admin layout, admin API routes) import this; the client only receives a boolean.
export const ADMIN_EMAIL = 'crufty01@gmail.com'

export function isAdminEmail(email?: string | null): boolean {
    return !!email && email === ADMIN_EMAIL
}
