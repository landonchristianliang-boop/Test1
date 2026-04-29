import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null =
  URL && KEY ? createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true } }) : null

export const isCloudMode = Boolean(supabase)

let bannerShown = false
export function showLocalOnlyBanner() {
  if (bannerShown) return
  bannerShown = true
  if (!isCloudMode) {
    // eslint-disable-next-line no-console
    console.log('[mlsnl5] local-only mode — add Supabase credentials to sync across devices')
  }
}

export async function safeSupabase<T>(
  fn: (sb: SupabaseClient) => Promise<T>,
): Promise<T | null> {
  if (!supabase) return null
  try {
    return await fn(supabase)
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('[mlsnl5] supabase call failed (data is safe locally)', err)
    return null
  }
}
