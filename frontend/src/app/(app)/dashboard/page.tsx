import KpiCards from "@/components/dashboard/KpiCards";
import BestPricesWidget from "@/components/dashboard/BestPricesWidget";
import DealsWidget from "@/components/dashboard/DealsWidget";
import RecentOrdersList from "@/components/dashboard/RecentOrdersList";
import WelcomeHeader from "@/components/dashboard/WelcomeHeader";

export default function DashboardPage() {
    return (
        <div className="pb-10 md:py-6">
            <WelcomeHeader />
            <KpiCards />
            <div className="md:grid md:grid-cols-[1fr_360px] md:gap-6 md:px-6 md:mt-4">
                <div>
                    <DealsWidget />
                    <BestPricesWidget />
                </div>
                <div className="md:sticky md:top-6 md:self-start">
                    <RecentOrdersList />
                </div>
            </div>
        </div>
    );
}
