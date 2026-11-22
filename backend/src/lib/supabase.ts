import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const ATTACHMENTS_BUCKET = 'attachments'; //nom de bucket dans supabse

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY; // pour acceder au stoarge

    // TEMPORAIRE : à supprimer quand le problème est réglé (affiche true/false, jamais la valeur)
    console.log('URL defined:', !!url, '| KEY defined:', !!key);

    if (!url || !key) {
      throw { status: 500, message: "Storage is not configured" };
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}