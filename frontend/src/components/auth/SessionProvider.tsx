"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const loadSession = useAuthStore((s) => s.loadSession);

    useEffect(() => {
        loadSession();
    }, [loadSession]);

    return <>{children}</>;
}
