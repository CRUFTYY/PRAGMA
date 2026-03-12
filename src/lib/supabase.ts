import { createBrowserClient } from '@supabase/ssr'

export const createClient = () => {
    const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const projectId = projectUrl.match(/https:\/\/(.*?)\.supabase\.co/)?.[1]
    const cookieName = projectId ? `sb-${projectId}-auth-token` : undefined

    return createBrowserClient(
        projectUrl,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookieOptions: {
                name: cookieName,
                path: '/',
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
            },
        }
    )
}
