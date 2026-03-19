import React from 'react';
import { Target, Eye, Gem, Heart, Users } from 'lucide-react';

const DNA_ITEMS = [
  {
    title: 'Misión',
    content: 'Democratizar el acceso a inversiones de capital sistémico a través de tecnología avanzada y gobernanza transparente, empoderando a inversores individuales con herramientas de nivel institucional.',
    icon: Target,
    color: 'from-green-500/20 to-emerald-500/5',
    borderColor: 'border-green-500/20'
  },
  {
    title: 'Visión',
    content: 'Ser la plataforma líder global en gestión de inversiones descentralizada, donde la inteligencia colectiva y la automatización redefinen el futuro de la creación de riqueza.',
    icon: Eye,
    color: 'from-blue-500/20 to-cyan-500/5',
    borderColor: 'border-blue-500/20'
  },
  {
    title: 'Propuesta de Valor',
    content: 'Ofrecemos una interfaz intuitiva que combina análisis de mercado en tiempo real, estrategias de inversión algorítmicas y una comunidad de expertos, todo en un entorno seguro y regulado.',
    icon: Gem,
    color: 'from-purple-500/20 to-pink-500/5',
    borderColor: 'border-purple-500/20'
  }
];

export default function BrandDNA() {
  return (
    <div className="space-y-12">
      {/* Upper Grid - Mission/Vision/Value */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {DNA_ITEMS.map((item, idx) => (
          <div 
            key={idx}
            className={`
              p-8 rounded-3xl bg-gradient-to-br ${item.color} border ${item.borderColor}
              backdrop-blur-sm relative overflow-hidden group
            `}
          >
            <item.icon className="w-8 h-8 mb-6 text-white opacity-80 group-hover:scale-110 transition-transform duration-300" />
            <h3 className="text-xl font-bold mb-4">{item.title}</h3>
            <p className="text-zinc-400 leading-relaxed text-sm">
              {item.content}
            </p>
          </div>
        ))}
      </div>

      {/* Personality & Audience */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-6 h-6 text-[#22c55e]" />
            <h3 className="text-2xl font-bold">Personalidad</h3>
          </div>
          <div className="flex flex-wrap gap-3">
            {['Vanguardista', 'Transparente', 'Sofisticada', 'Confiable', 'Disruptiva', 'Precisa'].map((attr) => (
              <span key={attr} className="px-5 py-2 rounded-full bg-white/5 border border-white/10 text-sm font-medium hover:bg-[#22c55e]/10 hover:border-[#22c55e]/30 hover:text-[#22c55e] transition-all cursor-default">
                {attr}
              </span>
            ))}
          </div>
          <p className="mt-6 text-zinc-400 text-sm leading-relaxed">
            Nuestra personalidad equilibra la audacia de la innovación tecnológica con la serenidad de la sabiduría financiera tradicional. Somos el socio experto que no teme romper moldes.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-[#0a0a0a] border border-white/5">
          <div className="flex items-center gap-3 mb-8">
            <Users className="w-6 h-6 text-blue-500" />
            <h3 className="text-2xl font-bold">Público Objetivo</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <h4 className="text-sm font-bold mb-1 text-white">Inversores Digitales Natos</h4>
              <p className="text-xs text-zinc-500">Millennials y Gen Z que buscan alternativas a la banca tradicional y valoran la autonomía tecnológica.</p>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/5">
              <h4 className="text-sm font-bold mb-1 text-white">Instituciones Innovadoras</h4>
              <p className="text-xs text-zinc-500">Family offices y pequeños fondos que requieren dashboards de control modernos y transparentes.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
