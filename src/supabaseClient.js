import { createClient } from '@supabase/supabase-js';

/**
 * Initializes and returns the Supabase client based on environment variables
 * or local connection settings saved in browser localStorage.
 */
export const getSupabaseClient = () => {
  const url = localStorage.getItem('promek_supabase_url') || import.meta.env.VITE_SUPABASE_URL || '';
  const key = localStorage.getItem('promek_supabase_anon_key') || import.meta.env.VITE_SUPABASE_ANON_KEY || '';
  
  if (!url || !key) {
    return null;
  }
  
  try {
    return createClient(url, key);
  } catch (e) {
    console.error("Supabase client creation failed:", e);
    return null;
  }
};
