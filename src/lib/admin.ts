/**
 * Administradores de la plataforma. Se configuran con la variable de entorno ADMIN_EMAILS
 * (lista separada por comas). Si no está definida se usa el administrador original, para no
 * perder acceso al panel. En el navegador la variable no existe: allí solo se usa para mostrar
 * u ocultar el enlace al panel; la autorización real se valida siempre en el servidor.
 */
const DEFAULT_ADMIN_EMAILS = 'crufty01@gmail.com'

export function isAdminEmail(email?: string | null): boolean {
    if (!email) return false
    const allowed = (process.env.ADMIN_EMAILS || DEFAULT_ADMIN_EMAILS)
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    return allowed.includes(email.toLowerCase())
}
