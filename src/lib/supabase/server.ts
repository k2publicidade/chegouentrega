import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export function createClient() {
    const cookieStore = cookies()

    // Get auth token from cookies if available
    const authToken = cookieStore.get('sb-access-token')?.value ||
                     cookieStore.get('supabase-auth-token')?.value

    return createSupabaseClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            auth: {
                autoRefreshToken: true,
                persistSession: false, // Server-side doesn't persist
                detectSessionInUrl: false,
            },
            global: {
                headers: authToken ? {
                    Authorization: `Bearer ${authToken}`
                } : {}
            }
        }
    )
}
