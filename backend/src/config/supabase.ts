import { createClient } from '@supabase/supabase-js';

let adminClient: ReturnType<typeof createClient>;

export function getSupabaseAdmin() {
    if (!adminClient) {
        const url = process.env['SUPABASE_URL'];
        const serviceKey = process.env['SUPABASE_SERVICE_ROLE_KEY'];

        if (!url || !serviceKey) {
            throw new Error('SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY são obrigatórios');
        }

        adminClient = createClient(url, serviceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false,
            },
        });
    }

    return adminClient;
}
