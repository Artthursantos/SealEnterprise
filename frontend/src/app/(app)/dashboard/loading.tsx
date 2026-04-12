export default function DashboardLoading() {
    return (
        <div className="pb-10 md:py-6 animate-pulse">
            {/* WelcomeHeader skeleton */}
            <div className="px-5 pt-2 pb-4 md:px-6 md:pt-6 md:pb-5">
                <div className="h-3 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                <div className="h-5 w-52 bg-slate-200 dark:bg-slate-700 rounded mb-4" />
                <div className="h-14 w-full md:max-w-xs bg-slate-200 dark:bg-slate-700 rounded-2xl" />
            </div>

            {/* KPI cards skeleton */}
            <div className="mt-4 flex overflow-x-auto gap-4 px-5 no-scrollbar py-2 md:grid md:grid-cols-3 md:overflow-visible md:px-6">
                {[1, 2, 3].map((n) => (
                    <div key={n} className="flex-shrink-0 w-44 md:w-auto h-28 bg-slate-200 dark:bg-slate-700 rounded-2xl" />
                ))}
            </div>

            {/* Content grid skeleton */}
            <div className="md:grid md:grid-cols-[1fr_360px] md:gap-6 md:px-6 md:mt-4">
                {/* BestPrices skeleton */}
                <div className="mt-10 px-5 md:mt-0 md:px-0">
                    <div className="flex items-center justify-between mb-5">
                        <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
                        <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                    <div className="space-y-4">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-32 rounded-3xl bg-slate-200 dark:bg-slate-700" />
                        ))}
                    </div>
                </div>

                {/* RecentOrders skeleton */}
                <div className="mt-10 px-5 md:mt-0 md:px-0">
                    <div className="flex items-center justify-between mb-5">
                        <div className="h-5 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
                        <div className="h-3 w-14 bg-slate-200 dark:bg-slate-700 rounded" />
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-3xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="px-5 py-4 flex items-center justify-between gap-3">
                                <div className="space-y-1.5">
                                    <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
                                    <div className="h-3 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
                                </div>
                                <div className="h-6 w-20 bg-slate-200 dark:bg-slate-700 rounded-lg" />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
