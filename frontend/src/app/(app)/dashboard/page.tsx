import KpiCards from "@/components/dashboard/KpiCards";
import BestPricesWidget from "@/components/dashboard/BestPricesWidget";
import RecentOrdersList from "@/components/dashboard/RecentOrdersList";
import SuppliersRow from "@/components/dashboard/SuppliersRow";
import WelcomeHeader from "@/components/dashboard/WelcomeHeader";

export default function DashboardPage() {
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
