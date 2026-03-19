import React from 'react';
import { Quote, MessageCircle, Megaphone, CheckCircle2 } from 'lucide-react';

export default function VerbalIdentity() {
  return (
    <div className="space-y-12">
      {/* Tone and Voice */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <MessageCircle className="w-6 h-6 text-[#22c55e]" />
          <h3 className="text-2xl font-bold">Tono y Voz</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
            <h4 className="text-lg font-bold mb-4 text-[#22c55e]">Nuestra Voz es...</h4>
            <ul className="space-y-4">
              {[
                { title: 'Experta pero accesible', desc: 'Hablamos con autoridad pero sin tecnicismos innecesarios.' },
                { title: 'Visionaria', desc: 'Siempre enfocada en el futuro y las posibilidades.' },
                { title: 'Transparente', desc: 'Directa y honesta sobre riesgos y oportunidades.' }
              ].map((item, i) => (
                <li key={i} className="flex gap-4">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#22c55e] mt-2 flex-shrink-0" />
                  <div>
                    <span className="block font-bold text-white text-sm">{item.title}</span>
                    <span className="text-xs text-zinc-500">{item.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
            <h4 className="text-lg font-bold mb-4 text-zinc-400">Nuestro Tono es...</h4>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-600 mb-2">
                  <span>Profesional</span>
                  <span>Cercano</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-[#22c55e] w-[70%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-600 mb-2">
                  <span>Serio</span>
                  <span>Entusiasta</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-zinc-500 to-[#22c55e] w-[40%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Lines */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <Megaphone className="w-6 h-6 text-blue-500" />
          <h3 className="text-2xl font-bold">Líneas Editoriales</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { tag: 'Educar', title: 'Finanzas para el futuro', desc: 'Contenido didáctico sobre mercados y tecnología blockchain.' },
            { tag: 'Inspirar', title: 'Historias de Libertad', desc: 'Casos de éxito de inversores que alcanzaron sus metas con nosotros.' },
            { tag: 'Informar', title: 'Pulso del Mercado', desc: 'Análisis técnicos y noticias clave de última hora.' }
          ].map((line, i) => (
            <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/[0.07] transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#22c55e] mb-2 block">{line.tag}</span>
              <h4 className="font-bold mb-2">{line.title}</h4>
              <p className="text-sm text-zinc-500 leading-relaxed">{line.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Slogan Section */}
      <section className="p-12 rounded-[40px] bg-gradient-to-br from-[#0a0a0a] to-[#111] border border-white/5 text-center relative overflow-hidden">
        <blockquote className="absolute top-0 left-0 text-[120px] text-white/5 font-serif pointer-events-none select-none ml-8 mt-4">"</blockquote>
        <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest mb-6 block">Nuestro Eslogan</span>
        <h2 className="text-3xl lg:text-5xl font-bold italic tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-400 to-zinc-600">
          "Gobernanza de Capital Sistémica."
        </h2>
        <p className="mt-8 text-zinc-500 text-sm max-w-xl mx-auto italic">
          Resume nuestra promesa de orden, inteligencia y escalabilidad en un mundo financiero complejo.
        </p>
      </section>
    </div>
  );
}
