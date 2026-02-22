import MobileHeader from "@/components/layout/MobileHeader";
import BottomNav from "@/components/layout/BottomNav";

export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative flex min-h-screen flex-col max-w-md mx-auto bg-background pb-20">
            <MobileHeader showSearch />
            <main className="flex-1">{children}</main>
            <BottomNav />
        </div>
    );
}
