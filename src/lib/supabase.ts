import { createBrowserClient } from '@supabase/ssr'

function buildBrowserClient(supabaseUrl: string, supabaseAnonKey: string) {
    return createBrowserClient(supabaseUrl, supabaseAnonKey)
}

export const createClient = () => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (supabaseUrl && supabaseAnonKey) {
        return buildBrowserClient(supabaseUrl, supabaseAnonKey)
    }

    return {
        auth: {
            getUser: async () => ({ data: { user: null }, error: null }),
            signOut: async () => ({ error: null }),
        },
    } as unknown as ReturnType<typeof buildBrowserClient>
}
