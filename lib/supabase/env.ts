// NEXT_PUBLIC_ values are inlined at build time, so each one must be read by its full name.
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Without these two values the app runs in guest mode (saved in this browser only). */
export const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);
