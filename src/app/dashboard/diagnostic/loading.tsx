import React from 'react'

export default function DiagnosticLoading() {
    return (
        <div className="w-full mx-auto max-w-[var(--content-max-width)] space-y-6 animate-pulse">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="h-8 w-64 bg-zinc-800 rounded mb-2"></div>
                    <div className="h-4 w-96 bg-zinc-900 rounded"></div>
                </div>
                <div className="h-10 w-32 bg-zinc-800 rounded-lg"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl h-[350px] md:col-span-1"></div>
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl h-[350px] md:col-span-2"></div>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl h-[450px] w-full"></div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl h-[500px] w-full"></div>
        </div>
    )
}
