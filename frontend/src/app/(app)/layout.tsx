import MobileHeader from "@/components/layout/MobileHeader";
import BottomNav from "@/components/layout/BottomNav";
import Sidebar from "@/components/layout/Sidebar";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative min-h-screen bg-background">
            {/* Desktop sidebar — hidden on mobile */}
            <Sidebar />

            {/* Content column */}
            <div className="flex flex-col min-h-screen max-w-md mx-auto md:max-w-none md:ml-60 pb-20 md:pb-0">
                <MobileHeader />
                <main className="flex-1">{children}</main>
                <BottomNav />
            </div>
        </div>
    );
}
