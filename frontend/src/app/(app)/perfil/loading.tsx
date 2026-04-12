export default function PerfilLoading() {
    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28 md:max-w-2xl md:mx-auto md:pb-12 animate-pulse">
            {/* Profile hero skeleton */}
            <div className="bg-white dark:bg-slate-900 px-5 pt-8 pb-6 flex flex-col items-center gap-3 md:rounded-2xl md:mt-6 md:mx-4">
                <div className="size-20 rounded-full bg-slate-200 dark:bg-slate-700" />
                <div className="space-y-2 text-center">
                    <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded mx-auto" />
                    <div className="h-4 w-44 bg-slate-200 dark:bg-slate-700 rounded mx-auto" />
                </div>
                <div className="h-7 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
            </div>

            {/* Settings sections skeleton */}
            {[1, 2].map((section) => (
                <div key={section} className="mt-5 px-4">
                    <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded mb-2 ml-1" />
                    <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
                        {[1, 2, 3].map((row) => (
                            <div key={row} className="flex items-center gap-3 px-4 py-3.5">
                                <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
                                <div className="flex-1 space-y-1.5">
                                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                                    <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
