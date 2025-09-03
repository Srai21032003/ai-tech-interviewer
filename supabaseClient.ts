import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export const supabaseInitializationError: string | null = !supabase
  ? 'Supabase environment variables SUPABASE_URL and SUPABASE_ANON_KEY are not set. Please configure them to use authentication and history features.'
  : null;

if (supabaseInitializationError) {
  console.error(supabaseInitializationError);
}
