export function StatCard({ label, value }: { label: string, value: string }) {
    return (
        <div className="bg-[#121212] border border-white/5 rounded-xl p-5 flex flex-col justify-center shadow-lg hover:border-white/10 transition-colors">
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mb-2">{label}</p>
            <h3 className="text-2xl font-black font-mono text-white tracking-tight">{value}</h3>
        </div>
    )
}
