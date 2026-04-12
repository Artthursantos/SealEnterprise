export default function CarrinhoLoading() {
    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-40 md:pb-8 md:max-w-3xl md:mx-auto animate-pulse">
            <div className="px-4 pt-4 pb-2 md:px-8 md:pt-6">
                <div className="h-7 w-36 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                <div className="h-4 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
            </div>
            <div className="px-4 space-y-3 mt-2 md:px-8">
                {[1, 2, 3].map((n) => (
                    <div key={n} className="bg-white dark:bg-slate-900 rounded-2xl p-4">
                        <div className="flex gap-3">
                            <div className="w-14 h-14 rounded-xl bg-slate-200 dark:bg-slate-700 flex-shrink-0" />
                            <div className="flex-1 space-y-2 py-1">
                                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
                                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
                            </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                            <div className="h-10 w-32 bg-slate-200 dark:bg-slate-700 rounded-xl" />
                            <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
