"use client";

import { useAuthStore } from "@/store/authStore";

// Comprador
import KpiCards from "@/components/dashboard/KpiCards";
import BestPricesWidget from "@/components/dashboard/BestPricesWidget";
import RecentOrdersList from "@/components/dashboard/RecentOrdersList";
import SuppliersRow from "@/components/dashboard/SuppliersRow";
import WelcomeHeader from "@/components/dashboard/WelcomeHeader";

// Fornecedor
import FornecedorWelcomeHeader from "@/components/dashboard/fornecedor/FornecedorWelcomeHeader";
import SalesKpiCards from "@/components/dashboard/fornecedor/SalesKpiCards";
import MyProductsWidget from "@/components/dashboard/fornecedor/MyProductsWidget";
import RecentSalesWidget from "@/components/dashboard/fornecedor/RecentSalesWidget";

export default function DashboardPage() {
    const role = useAuthStore((s) => s.user?.role ?? "comprador");

    if (role === "fornecedor") {
        return (
            <div className="pb-10 md:py-6">
                <FornecedorWelcomeHeader />
                <SalesKpiCards />
                <div className="md:grid md:grid-cols-2 md:gap-6 md:px-6 md:mt-4">
                    <MyProductsWidget />
                    <RecentSalesWidget />
                </div>
            </div>
        );
    }

    return (
        <div className="pb-10 md:py-6">
            <WelcomeHeader />
            <KpiCards />
            <div className="md:grid md:grid-cols-[1fr_360px] md:gap-6 md:px-6 md:mt-4">
                <BestPricesWidget />
                <div className="md:sticky md:top-6 md:self-start">
                    <RecentOrdersList />
                </div>
            </div>
            <SuppliersRow />
        </div>
    );
}

