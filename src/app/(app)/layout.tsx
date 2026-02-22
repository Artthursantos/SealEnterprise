export default function AppLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="relative flex min-h-screen flex-col max-w-md mx-auto bg-background pb-20">
            {children}
        </div>
    );
}
