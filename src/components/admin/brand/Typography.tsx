import React from 'react';
import { Type, ArrowDownRight } from 'lucide-react';

export default function Typography() {
  return (
    <div className="space-y-16">
      {/* Primary Font */}
      <section>
        <div className="flex items-center gap-3 mb-10">
          <Type className="w-6 h-6 text-[#22c55e]" />
          <h3 className="text-2xl font-bold">Fuente Principal: Inter</h3>
        </div>
        
        <div className="p-10 rounded-[40px] bg-[#0a0a0a] border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-bold select-none group-hover:opacity-10 transition-opacity">Aa</div>
          <div className="space-y-8 relative z-10">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Light / 300</span>
              <p className="text-4xl lg:text-5xl font-light">The quick brown fox jumps over the lazy dog.</p>
            </div>
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Regular / 400</span>
              <p className="text-4xl lg:text-5xl font-normal">The quick brown fox jumps over the lazy dog.</p>
            </div>
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Bold / 700</span>
              <p className="text-4xl lg:text-5xl font-bold">The quick brown fox jumps over the lazy dog.</p>
            </div>
          </div>
        </div>
        <p className="mt-6 text-sm text-zinc-500 leading-relaxed max-w-2xl">
          Inter es una tipografía geométrica diseñada para la legibilidad en pantallas. Se utiliza para todo el cuerpo de texto, botones y navegación.
        </p>
      </section>

      {/* Font Hierarchy Showcase */}
      <section>
        <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-zinc-600 mb-10">Jerarquía Visual</h3>
        <div className="space-y-12">
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h1 className="text-7xl font-bold tracking-tighter">H1 Display</h1>
              <p className="text-xs font-mono text-zinc-600 mt-2">Inter Bold / 72px / -0.05em Tracking</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-[#22c55e] hidden md:block" />
          </div>
          
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h2 className="text-5xl font-bold tracking-tight">H2 Headline Title</h2>
              <p className="text-xs font-mono text-zinc-600 mt-2">Inter Bold / 48px / -0.02em Tracking</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-[#22c55e] hidden md:block" />
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h3 className="text-2xl font-bold">H3 Section Subtitle</h3>
              <p className="text-xs font-mono text-zinc-600 mt-2">Inter Bold / 24px</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-[#22c55e] hidden md:block" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-white/5">
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Body Text</span>
              <p className="text-base text-zinc-400 leading-relaxed">
                Este es el cuerpo de texto estándar para PRAGMA. Utilizamos un tamaño base de 16px con un interlineado generoso (1.6) para asegurar que la lectura sea fluida en dashboards complejos.
              </p>
            </div>
            <div>
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Caption / Small</span>
              <p className="text-sm text-zinc-500 leading-normal">
                Las notas al pie y descripciones secundarias utilizan este estilo. Se mantiene una opacidad reducida para no competir visualmente con el contenido principal.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
