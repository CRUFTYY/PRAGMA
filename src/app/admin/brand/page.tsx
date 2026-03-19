'use client';

import React, { useState } from 'react';
import { 
  Shield, 
  Palette, 
  Type, 
  Image as ImageIcon, 
  Layout, 
  FileText, 
  Visual, 
  MessageSquare,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import BrandDNA from '@/components/admin/brand/BrandDNA';
import VerbalIdentity from '@/components/admin/brand/VerbalIdentity';
import VisualIdentity from '@/components/admin/brand/VisualIdentity';
import ColorSystem from '@/components/admin/brand/ColorSystem';
import Typography from '@/components/admin/brand/Typography';
import BrandAssets from '@/components/admin/brand/BrandAssets';

const SECTIONS = [
  { id: 'dna', label: 'ADN de Marca', icon: Shield },
  { id: 'verbal', label: 'Identidad Verbal', icon: MessageSquare },
  { id: 'visual', label: 'Identidad Visual', icon: Layout },
  { id: 'colors', label: 'Sistema Cromático', icon: Palette },
  { id: 'typography', label: 'Tipografía', icon: Type },
  { id: 'photo', label: 'Estilo & Iconos', icon: ImageIcon },
  { id: 'apps', label: 'Aplicaciones', icon: Layout },
  { id: 'grid', label: 'Grilla & Retícula', icon: Layout },
];

export default function BrandBookPage() {
  const [activeSection, setActiveSection] = useState('dna');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderSection = () => {
    switch (activeSection) {
      case 'dna': return <BrandDNA />;
      case 'verbal': return <VerbalIdentity />;
      case 'visual': return <VisualIdentity />;
      case 'colors': return <ColorSystem />;
      case 'typography': return <Typography />;
      case 'photo': 
      case 'apps':
      case 'grid':
        return <BrandAssets activeSection={activeSection} />;
      default: return <BrandDNA />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex">
      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-[#0a0a0a] border-r border-white/5 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:relative lg:translate-x-0
      `}>
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-[#22c55e] rounded-lg"></div>
            <h1 className="text-xl font-bold tracking-tight">PRAGMA <span className="text-zinc-500 font-normal">Brand</span></h1>
          </div>

          <nav className="space-y-1">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => {
                    setActiveSection(section.id);
                    setIsSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-white/10 text-white shadow-lg shadow-black/20' 
                      : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#22c55e]' : ''}`} />
                  {section.label}
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto text-zinc-600" />}
                </button>
              );
            })}
          </nav>
        </div>
        
        <div className="absolute bottom-8 left-8 right-8">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#22c55e]/10 to-transparent border border-[#22c55e]/20">
            <p className="text-xs text-[#22c55e] font-semibold mb-1 uppercase tracking-wider">Status</p>
            <p className="text-sm text-zinc-300">V1.0 - Official Guidelines</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {/* Mobile Header */}
        <div className="lg:hidden p-4 border-b border-white/5 flex items-center justify-between bg-[#0a0a0a]/50 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-[#22c55e] rounded flex-shrink-0"></div>
            <span className="font-bold text-sm">PRAGMA</span>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 text-zinc-400"
          >
            {isSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Content Area */}
        <div className="h-full overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl mx-auto p-6 lg:p-12">
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#22c55e]/5 blur-[120px] rounded-full -mr-64 -mt-64 pointer-events-none"></div>
            
            <header className="mb-12 relative animate-fade-in">
              <div className="flex items-center gap-2 text-zinc-500 text-sm mb-4">
                <span>Brand Book</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-zinc-300">{SECTIONS.find(s => s.id === activeSection)?.label}</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold tracking-tight mb-2">
                {SECTIONS.find(s => s.id === activeSection)?.label}
              </h2>
              <div className="h-1 w-20 bg-[#22c55e] rounded-full"></div>
            </header>

            <div className="relative z-10 animate-slide-up">
              {renderSection()}
            </div>
          </div>
        </div>
      </main>

      <style jsx global>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.8s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
