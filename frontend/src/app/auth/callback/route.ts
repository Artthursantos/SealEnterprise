import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

/**
 * Callback de autenticação por e-mail (confirmação de cadastro).
 *
 * O link enviado pelo Supabase aponta para cá com um `code` (fluxo PKCE) ou,
 * dependendo do template, com `token_hash` + `type`. Trocamos esse parâmetro
 * por uma sessão válida (cookies) e redirecionamos o usuário já logado.
 */
export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const tokenHash = searchParams.get("token_hash");
    const type = searchParams.get("type") as EmailOtpType | null;
    const next = searchParams.get("next") ?? "/dashboard";
    const authError =
        searchParams.get("error_description") ?? searchParams.get("error");

    // Link expirado/já usado: o Supabase manda os parâmetros de erro.
    if (authError) {
        return NextResponse.redirect(
            `${origin}/login?erro=${encodeURIComponent(authError)}`
        );
    }

    const supabase = await createClient();

    if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) return NextResponse.redirect(`${origin}${next}`);
    } else if (tokenHash && type) {
        const { error } = await supabase.auth.verifyOtp({
            type,
            token_hash: tokenHash,
        });
        if (!error) return NextResponse.redirect(`${origin}${next}`);
    }

    // Não foi possível abrir uma sessão (ex.: link aberto em outro dispositivo,
    // onde o verificador PKCE não existe). Mesmo assim o e-mail já foi
    // confirmado no Supabase — basta o usuário fazer login.
    return NextResponse.redirect(`${origin}/login?confirmado=1`);
}
