import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// null when env vars are missing so the public /verify page still loads
export const supabase = url && anonKey ? createClient(url, anonKey) : null

export function supabaseConfigured() {
  return supabase !== null
}
