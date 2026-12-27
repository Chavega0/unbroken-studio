// Las llaves y direcciones que usa el servidor. Al conectar Supabase desde Vercel, las tres primeras llegan solas con otro nombre.
export interface Entorno {
  DATABASE_URL?: string; VITE_SUPABASE_URL?: string; VITE_SUPABASE_PUBLISHABLE_KEY?: string
  STRIPE_SECRET_KEY?: string; STRIPE_WEBHOOK_SECRET?: string; GHL_TOKEN?: string; GHL_LOCATION_ID?: string; CRON_SECRET?: string
}
export function entorno(e: Record<string, string | undefined>): Entorno {
  return {
    ...e,
    DATABASE_URL: e.DATABASE_URL || e.POSTGRES_URL,
    VITE_SUPABASE_URL: (e.VITE_SUPABASE_URL || e.SUPABASE_URL)?.replace(/\/+$/, ''),
    VITE_SUPABASE_PUBLISHABLE_KEY: e.VITE_SUPABASE_PUBLISHABLE_KEY || e.SUPABASE_PUBLISHABLE_KEY,
  }
}
