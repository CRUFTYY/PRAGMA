import React from 'react';
import { Copy, Check } from 'lucide-react';

const COLORS = {
  primary: [
    { name: 'Pragma Green', hex: '#22C55E', rgb: '34, 197, 94', cmyk: '75, 0, 100, 0', pantone: '7488 C' },
    { name: 'Pure Black', hex: '#000000', rgb: '0, 0, 0', cmyk: '0, 0, 0, 100', pantone: 'Black 6 C' },
    { name: 'Pure White', hex: '#FFFFFF', rgb: '255, 255, 255', cmyk: '0, 0, 0, 0', pantone: 'P 1-1 C' },
  ],
  secondary: [
    { name: 'Deep Sea', hex: '#0F172A', rgb: '15, 23, 42', cmyk: '88, 77, 47, 53', pantone: '2767 C' },
    { name: 'Ocean Blue', hex: '#3B82F6', rgb: '59, 130, 246', cmyk: '71, 46, 0, 0', pantone: '2133 C' },
    { name: 'Slate Gray', hex: '#64748B', rgb: '100, 116, 139', cmyk: '60, 46, 36, 10', pantone: '7544 C' },
  ]
};

function ColorCard({ color }: { color: typeof COLORS.primary[0] }) {
  const [copied, setCopied] = React.useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(color.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group relative">
      <div 
        className="w-full aspect-square rounded-3xl shadow-2xl transition-transform duration-500 group-hover:scale-[1.02] relative overflow-hidden"
        style={{ backgroundColor: color.hex }}
      >
        <button aria-label="Copiar color" 
          onClick={copyToClipboard}
          className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]"
        >
          {copied ? <Check className="w-8 h-8 text-white" /> : <Copy className="w-8 h-8 text-white" />}
        </button>
      </div>
      <div className="mt-6 space-y-4">
        <div>
          <h4 className="text-lg font-bold">{color.name}</h4>
          <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest">{color.hex}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-micro font-mono text-zinc-400">
          <div className="p-2 rounded-lg bg-white/5 border border-white/5">
            <span className="block text-zinc-500 mb-1 uppercase tracking-tighter">RGB</span>
            {color.rgb}
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/5">
            <span className="block text-zinc-500 mb-1 uppercase tracking-tighter">CMYK</span>
            {color.cmyk}
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/5 col-span-2">
            <span className="block text-zinc-500 mb-1 uppercase tracking-tighter">Pantone</span>
            {color.pantone}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ColorSystem() {
  return (
    <div className="space-y-16">
      <section>
        <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-zinc-500 mb-10">Paleta Primaria</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {COLORS.primary.map((c, i) => <ColorCard key={i} color={c} />)}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-zinc-500 mb-10">Paleta Secundaria</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {COLORS.secondary.map((c, i) => <ColorCard key={i} color={c} />)}
        </div>
      </section>

      <section className="p-8 rounded-3xl bg-gradient-to-r from-emerald-400/5 to-transparent border border-emerald-400/10">
        <h4 className="text-sm font-bold mb-4">Uso de Degradados</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-20 rounded-xl bg-gradient-to-r from-black to-emerald-400/20 border border-white/5 flex items-center px-6">
            <span className="text-xs font-mono text-zinc-500">Black to Pragma Over 20</span>
          </div>
          <div className="h-20 rounded-xl bg-gradient-to-r from-emerald-400 to-blue-500 border border-white/5 flex items-center px-6">
            <span className="text-xs font-mono text-white/50">Pragma to Ocean Blue</span>
          </div>
        </div>
      </section>
    </div>
  );
}
