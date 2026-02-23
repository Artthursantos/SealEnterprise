export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className="min-h-screen bg-brand-bg-light dark:bg-slate-950 flex flex-col">
            {children}
        </main>
    );
}
