/**
 * Email templates live in supabase/functions/_shared so the edge functions can
 * deploy them (Supabase only bundles files inside supabase/functions). The app
 * server re-exports them from here so both render the same email.
 */
export * from "../../../supabase/functions/_shared/email-templates.ts";
