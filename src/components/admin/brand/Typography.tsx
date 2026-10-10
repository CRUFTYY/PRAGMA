import React from 'react';
import { Type, ArrowDownRight } from 'lucide-react';

export default function Typography() {
  return (
    <div className="space-y-16">
      {/* Primary Font */}
      <section>
        <div className="flex items-center gap-3 mb-10">
          <Type className="w-6 h-6 text-emerald-400" />
          <h3 className="text-2xl font-bold">Fuente principal: Hanken Grotesk</h3>
        </div>

        <div className="p-10 rounded-[40px] bg-surface border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-9xl font-bold select-none group-hover:opacity-10 transition-opacity">Aa</div>
          <div className="space-y-8 relative z-10">
            <div>
              <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Regular / 400</span>
              <p className="text-4xl lg:text-5xl font-normal">El veloz murciélago hindú comía feliz cardillo y kiwi.</p>
            </div>
            <div>
              <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest mb-4 block">SemiBold / 600</span>
              <p className="text-4xl lg:text-5xl font-semibold">El veloz murciélago hindú comía feliz cardillo y kiwi.</p>
            </div>
            <div>
              <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Black / 900</span>
              <p className="text-4xl lg:text-5xl font-black">El veloz murciélago hindú comía feliz cardillo y kiwi.</p>
            </div>
          </div>
        </div>
        <p className="mt-6 text-sm text-zinc-500 leading-relaxed max-w-2xl">
          Hanken Grotesk es una grotesca de rasgos firmes con cifras tabulares y pesos de 100 a 900: sostiene titulares en Black y textos largos en Regular sin perder legibilidad. Se usa para todo el texto, botones y navegación. Las cifras, tickers y mediciones usan IBM Plex Mono. El tamaño mínimo de texto en toda la interfaz es 11px.
        </p>
      </section>

      {/* Font Hierarchy Showcase */}
      <section>
        <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-zinc-500 mb-10">Jerarquía Visual</h3>
        <div className="space-y-12">
          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h1 className="text-7xl font-bold tracking-tighter">H1 Display</h1>
              <p className="text-xs font-mono text-zinc-500 mt-2">Hanken Grotesk Bold / 72px / -0.05em tracking</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-emerald-400 hidden md:block" />
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h2 className="text-5xl font-bold tracking-tight">H2 Headline Title</h2>
              <p className="text-xs font-mono text-zinc-500 mt-2">Hanken Grotesk Bold / 48px / -0.02em tracking</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-emerald-400 hidden md:block" />
          </div>

          <div className="flex flex-col md:flex-row gap-6 md:items-end">
            <div className="flex-1">
              <h3 className="text-2xl font-bold">H3 Section Subtitle</h3>
              <p className="text-xs font-mono text-zinc-500 mt-2">Hanken Grotesk Bold / 24px</p>
            </div>
            <ArrowDownRight className="w-8 h-8 text-emerald-400 hidden md:block" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-white/5">
            <div>
              <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Body Text</span>
              <p className="text-base text-zinc-400 leading-relaxed">
                Este es el cuerpo de texto estándar para PRAGMA.investments. Utilizamos un tamaño base de 16px con un interlineado generoso (1.6) para asegurar que la lectura sea fluida en dashboards complejos.
              </p>
            </div>
            <div>
              <span className="text-micro font-mono text-zinc-500 uppercase tracking-widest mb-4 block">Caption / Small</span>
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
