import { createBrowserClient } from "@supabase/ssr";
import { Database } from "@/types/database";

export function createClient() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    if (process.env.NODE_ENV === "development") {
        // Log to help diagnose incorrect/missing env values during local dev
        // (this will show in the browser console when a client is created)
        // eslint-disable-next-line no-console
        console.debug("[supabase] NEXT_PUBLIC_SUPABASE_URL:", url);
        if (!url || !url.startsWith("http")) {
            // eslint-disable-next-line no-console
            console.error("[supabase] NEXT_PUBLIC_SUPABASE_URL parece inválida:", url);
        }
        if (!url.includes("supabase.co")) {
            // eslint-disable-next-line no-console
            console.warn("[supabase] NEXT_PUBLIC_SUPABASE_URL não contém 'supabase.co' — verifique o .env.local");
        }
    }

    return createBrowserClient<Database>(url, key);
}
