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
            <div className="pb-10">
                <FornecedorWelcomeHeader />
                <SalesKpiCards />
                <MyProductsWidget />
                <RecentSalesWidget />
            </div>
        );
    }

    return (
        <div className="pb-10">
            <WelcomeHeader />
            <KpiCards />
            <BestPricesWidget />
            <SuppliersRow />
            <RecentOrdersList />
        </div>
    );
}

