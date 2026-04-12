export default function PedidosLoading() {
    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-24 md:max-w-4xl md:mx-auto animate-pulse">
            <div className="px-4 pt-4 pb-3 md:px-8 md:pt-6">
                <div className="h-7 w-32 bg-slate-200 dark:bg-slate-700 rounded mb-1.5" />
                <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>

            {/* Tab pills skeleton */}
            <div className="flex gap-2 px-4 pb-4 overflow-x-auto no-scrollbar md:px-8">
                {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="flex-shrink-0 h-7 w-24 bg-slate-200 dark:bg-slate-700 rounded-full" />
                ))}
            </div>

            <div className="px-4 space-y-3 md:px-8 md:space-y-0 md:grid md:grid-cols-2 md:gap-4">
                {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-4 h-20">
                        <div className="flex justify-between gap-3">
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                            </div>
                            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded-lg w-20" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
