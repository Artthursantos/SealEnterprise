"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";
import { createClient } from "@/lib/supabase/client";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const loadSession = useAuthStore((s) => s.loadSession);

    useEffect(() => {
        loadSession();

        const supabase = createClient();
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event) => {
                if (
                    event === "SIGNED_IN" ||
                    event === "TOKEN_REFRESHED" ||
                    event === "SIGNED_OUT"
                ) {
                    loadSession();
                }
            }
        );

        return () => {
            subscription.unsubscribe();
        };
    }, [loadSession]);

    return <>{children}</>;
}
