export default function CatalogoLoading() {
    return (
        <div className="animate-pulse">
            {/* Search bar skeleton */}
            <div className="flex gap-2 px-4 py-3">
                <div className="flex-1 h-11 bg-slate-200 dark:bg-slate-700 rounded-xl" />
                <div className="w-11 h-11 bg-slate-200 dark:bg-slate-700 rounded-xl md:hidden" />
            </div>

            {/* Category pills skeleton */}
            <div className="flex gap-2 px-4 pb-3 overflow-x-auto no-scrollbar">
                {[1, 2, 3, 4, 5].map((n) => (
                    <div key={n} className="flex-shrink-0 h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded-full" />
                ))}
            </div>

            {/* Products grid skeleton */}
            <div className="grid grid-cols-2 gap-3 px-4 pb-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden">
                        <div className="aspect-square bg-slate-200 dark:bg-slate-700" />
                        <div className="p-3 space-y-2">
                            <div className="h-3.5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                            <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded-xl mt-1" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
