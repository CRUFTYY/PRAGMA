import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

// Rutas internas permitidas como destino post-login
const ALLOWED_NEXT_PATHS = new Set([
    'dashboard',
    'dashboard/portfolio',
    'dashboard/market',
    'dashboard/analytics',
    'dashboard/settings',
    'dashboard/alerts',
    'dashboard/diagnostico',
])

function sanitizeNext(next: string | null): string {
    if (!next) return 'dashboard'
    // Eliminar protocolo, doble slash y cualquier intento de redirect externo
    const stripped = next.replace(/^\/+/, '').split('?')[0].split('#')[0]
    return ALLOWED_NEXT_PATHS.has(stripped) ? stripped : 'dashboard'
}

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const next = sanitizeNext(searchParams.get('next'))

    if (code) {
        const cookieStore = await cookies()
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    get(name: string) {
                        return cookieStore.get(name)?.value
                    },
                    set(name: string, value: string, options: CookieOptions) {
                        cookieStore.set({ name, value, ...options })
                    },
                    remove(name: string, options: CookieOptions) {
                        cookieStore.delete({ name, ...options })
                    },
                },
            }
        )
        const isPopup = searchParams.get('popup') === '1'
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
            if (isPopup) {
                return NextResponse.redirect(`${origin}/auth/popup-callback`)
            }
            return NextResponse.redirect(`${origin}/${next}`)
        }
    }

    return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
