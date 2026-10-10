import React from 'react';
import { Maximize2, Minimize2, AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

export default function VisualIdentity() {
  return (
    <div className="space-y-16">
      {/* Primary Logo Showcase */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <Maximize2 className="w-6 h-6 text-emerald-400" />
          <h3 className="text-2xl font-bold">Logotipo Principal</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-12 rounded-[32px] bg-surface border border-white/5 flex flex-col items-center justify-center group">
            <div className="w-32 h-32 mb-8 transition-transform duration-500 group-hover:scale-110">
              <img src="/logo.svg" alt="PRAGMA.investments Logo" className="w-full h-full" />
            </div>
            <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Versión Isotipo (Dark)</span>
          </div>
          <div className="p-12 rounded-[32px] bg-white border border-black/5 flex flex-col items-center justify-center group">
            <div className="w-32 h-32 mb-8 transition-transform duration-500 group-hover:scale-110">
              <img src="/logo.svg" alt="PRAGMA.investments Logo" className="w-full h-full invert" />
            </div>
            <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Versión Isotipo (Light)</span>
          </div>
        </div>
      </section>

      {/* Grid of Reservation and Minimum Sizes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="p-8 rounded-3xl bg-surface border border-white/5">
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Minimize2 className="w-5 h-5 text-blue-500" />
            Área de Reserva
          </h4>
          <div className="aspect-video bg-white/5 rounded-2xl flex items-center justify-center relative border border-dashed border-white/10">
            <div className="absolute inset-4 border border-emerald-400/30 flex items-center justify-center">
              <img src="/logo.svg" alt="Safe Area" className="w-16 h-16 opacity-50" />
              <span className="absolute top-2 left-1/2 -translate-x-1/2 text-micro text-emerald-400 font-bold">X</span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-micro text-emerald-400 font-bold">X</span>
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-micro text-emerald-400 font-bold">X</span>
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-micro text-emerald-400 font-bold">X</span>
            </div>
          </div>
          <p className="mt-4 text-xs text-zinc-500 italic">El área de reserva se define por el ancho del cuadrado blanco (X) en el isotipo.</p>
        </section>

        <section className="p-8 rounded-3xl bg-surface border border-white/5">
          <h4 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Maximize2 className="w-5 h-5 text-emerald-400" />
            Tamaños Mínimos
          </h4>
          <div className="space-y-6">
            <div className="flex items-center gap-6">
              <img src="/logo.svg" alt="Small" className="w-6 h-6" />
              <span className="text-sm font-mono text-zinc-400">Digital: 24px</span>
            </div>
            <div className="flex items-center gap-6">
              <img src="/logo.svg" alt="Medium" className="w-10 h-10" />
              <span className="text-sm font-mono text-zinc-400">Digital: 40px</span>
            </div>
            <div className="flex items-center gap-6">
              <img src="/logo.svg" alt="Large" className="w-14 h-14" />
              <span className="text-sm font-mono text-zinc-400">Impresión: 8mm</span>
            </div>
          </div>
        </section>
      </div>

      {/* Forbidden Uses */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <AlertCircle className="w-6 h-6 text-red-500" />
          <h3 className="text-2xl font-bold">Usos No Permitidos</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'No rotar', imgStyle: 'rotate-45 opacity-40' },
            { label: 'No deformar', imgStyle: 'scale-x-150 opacity-40' },
            { label: 'Color erróneo', imgStyle: 'grayscale hue-rotate-90 opacity-40' },
            { label: 'Sin contraste', imgStyle: 'opacity-10' }
          ].map((item, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center relative group">
              <div className={`w-12 h-12 mb-4 ${item.imgStyle}`}>
                <img src="/logo.svg" alt="Logo" className="w-full h-full" />
              </div>
              <span className="text-micro font-bold uppercase tracking-widest text-zinc-500">{item.label}</span>
              <XCircle className="absolute top-2 right-2 w-4 h-4 text-red-500/50" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
