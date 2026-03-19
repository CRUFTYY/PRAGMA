import React from 'react';
import { Camera, Icons, Laptop, Smartphone, LayoutGrid, Layers } from 'lucide-react';

interface BrandAssetsProps {
  activeSection: string;
}

export default function BrandAssets({ activeSection }: BrandAssetsProps) {
  if (activeSection === 'photo') {
    return (
      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 mb-8">
            <Camera className="w-6 h-4 text-[#22c55e]" />
            <h3 className="text-2xl font-bold">Estilo Fotográfico</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-6">
              <div className="aspect-[4/3] rounded-3xl bg-zinc-900 border border-white/5 overflow-hidden group">
                <div className="w-full h-full bg-gradient-to-tr from-black via-zinc-800 to-zinc-700 opacity-50 group-hover:scale-105 transition-transform duration-700"></div>
              </div>
              <p className="text-sm text-zinc-400 italic">"Imagina imágenes de alta tecnología, interfaces limpias y espacios arquitectónicos modernos con luz natural."</p>
            </div>
            <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 flex flex-col justify-center">
              <h4 className="text-lg font-bold mb-4">Dirección de Arte</h4>
              <ul className="space-y-4">
                 {[
                   'Altos contrastes y sombras definidas.',
                   'Paleta de colores desaturada con acentos verdes.',
                   'Composiciones minimalistas y espacios en blanco.',
                   'Enfoque en el detalle y la textura tecnológica.'
                 ].map((item, i) => (
                   <li key={i} className="flex items-center gap-3 text-sm text-zinc-500">
                     <div className="w-1.5 h-1.5 rounded-full bg-[#22c55e]" />
                     {item}
                   </li>
                 ))}
              </ul>
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-8">
            <Layers className="w-6 h-4 text-blue-500" />
            <h3 className="text-2xl font-bold">Iconografía</h3>
          </div>
          <div className="p-10 rounded-3xl bg-[#0a0a0a] border border-white/5">
             <div className="grid grid-cols-4 md:grid-cols-8 gap-8">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-[#22c55e]/50 rounded-md" />
                    </div>
                    <span className="text-[10px] font-mono text-zinc-600">Icon.v{i+1}</span>
                  </div>
                ))}
             </div>
             <p className="mt-10 text-xs text-zinc-500 text-center">Utilizamos líneas finas (2px), terminaciones redondeadas y un estilo lineal minimalista.</p>
          </div>
        </section>
      </div>
    );
  }

  if (activeSection === 'apps') {
    return (
      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 mb-8">
            <Smartphone className="w-6 h-4 text-[#22c55e]" />
            <h3 className="text-2xl font-bold">Aplicaciones Digitales</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="p-1 border border-white/5 rounded-[40px] bg-[#0a0a0a] shadow-2xl overflow-hidden aspect-[9/16] relative group">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10"></div>
                <div className="absolute bottom-8 left-8 right-8 z-20">
                   <div className="w-10 h-10 bg-[#22c55e] rounded-xl mb-4"></div>
                   <h4 className="text-xl font-bold mb-2">PRAGMA App</h4>
                   <p className="text-xs text-zinc-400">Mobile Trading Interface Preview</p>
                </div>
                <div className="w-full h-full bg-zinc-900 group-hover:scale-105 transition-transform duration-1000"></div>
             </div>
             <div className="space-y-8">
                <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 aspect-video flex flex-col justify-between">
                   <Laptop className="w-8 h-8 text-blue-500" />
                   <div>
                      <h4 className="text-lg font-bold">Dashboard Web</h4>
                      <p className="text-sm text-zinc-500">Optimizado para monitores de alta resolución con glassmorphism.</p>
                   </div>
                </div>
                <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5 flex-1 flex flex-col justify-between">
                   <div className="flex gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/10" />
                      <div className="w-8 h-8 rounded-full bg-zinc-800" />
                   </div>
                   <div className="mt-8">
                      <h4 className="text-lg font-bold">Marketing & Social</h4>
                      <p className="text-sm text-zinc-500">Templates para Instagram, Twitter y LinkedIn.</p>
                   </div>
                </div>
             </div>
          </div>
        </section>
      </div>
    );
  }

  if (activeSection === 'grid') {
    return (
      <div className="space-y-12">
        <section>
          <div className="flex items-center gap-3 mb-8">
            <LayoutGrid className="w-6 h-4 text-[#22c55e]" />
            <h3 className="text-2xl font-bold">Grilla & Retícula</h3>
          </div>
          <div className="p-12 rounded-[40px] bg-[#0a0a0a] border border-white/5 relative overflow-hidden">
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(34, 197, 94, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 197, 94, 0.2) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
             <div className="relative z-10 max-w-2xl">
                <h4 className="text-3xl font-bold mb-6">Sistema de 12 Columnas</h4>
                <p className="text-zinc-400 leading-relaxed mb-8">
                  Nuestras interfaces se basan en una retícula de 12 columnas con un medianil (gutter) de 24px. Esto permite una composición matemática y armónica en todos los puntos de ruptura.
                </p>
                <div className="grid grid-cols-12 gap-2 h-4">
                   {[...Array(12)].map((_, i) => (
                     <div key={i} className="bg-[#22c55e]/20 border border-[#22c55e]/30 rounded-sm"></div>
                   ))}
                </div>
                <div className="mt-12 space-y-4">
                   <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-zinc-600 w-24">Column Width</span>
                      <div className="h-1 flex-1 bg-white/5 rounded-full"><div className="h-full bg-blue-500 w-[80%]" /></div>
                   </div>
                   <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-zinc-600 w-24">Gutter</span>
                      <div className="h-1 flex-1 bg-white/5 rounded-full"><div className="h-full bg-[#22c55e] w-[20%]" /></div>
                   </div>
                </div>
             </div>
          </div>
        </section>
      </div>
    );
  }

  return null;
}
