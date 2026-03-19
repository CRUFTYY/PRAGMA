'use client'

export function PortfolioFilter({ 
    allPortfolios, 
    validPortfolioId 
}: { 
    allPortfolios: { id: string, name: string }[] | null, 
    validPortfolioId: string | undefined 
}) {
    return (
        <div className="flex flex-col gap-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-widest opacity-80">Filtro de Portafolio</h2>
            <div className="flex flex-wrap gap-2">
                <a 
                    href="/dashboard/positions" 
                    onClick={(e) => {
                        e.preventDefault();
                        document.cookie = 'pragma_portfolio_id=; path=/; max-age=0;';
                        window.location.reload();
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${!validPortfolioId ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-zinc-900 border border-white/10 text-zinc-400 hover:bg-zinc-800'}`}
                >
                    GLOBAL (TODOS)
                </a>
                {allPortfolios?.map(p => (
                    <a 
                        key={p.id}
                        href="#"
                        onClick={(e) => {
                            e.preventDefault();
                            document.cookie = `pragma_portfolio_id=${p.id}; path=/; max-age=31536000;`;
                            window.location.reload();
                        }}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-300 ${validPortfolioId === p.id ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]' : 'bg-zinc-900 border border-white/10 text-zinc-400 hover:bg-zinc-800'}`}
                    >
                        {p.name.toUpperCase()}
                    </a>
                ))}
            </div>
        </div>
    )
}
