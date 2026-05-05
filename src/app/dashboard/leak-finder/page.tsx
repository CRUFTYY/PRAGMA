'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingDown,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Clock,
  DollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Leak,
  Frequency,
  calculateFutureValue,
  formatCurrency
} from '@/lib/leak_utils';

export default function LeakFinderPage() {
  const [leaks, setLeaks] = useState<Leak[]>([
    { id: '1', name: 'Netflix Premium', amount: 15, frequency: 'monthly' },
    { id: '2', name: 'Comisiones Gym (No voy)', amount: 40, frequency: 'monthly' }
  ]);

  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState<number>(0);
  const [newFreq, setNewFreq] = useState<Frequency>('monthly');

  const addLeak = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || newAmount <= 0) return;

    const newLeak: Leak = {
      id: Math.random().toString(36).substr(2, 9),
      name: newName,
      amount: newAmount,
      frequency: newFreq
    };

    setLeaks([...leaks, newLeak]);
    setNewName('');
    setNewAmount(0);
  };

  const removeLeak = (id: string) => {
    setLeaks(leaks.filter(l => l.id !== id));
  };

  const totals = useMemo(() => {
    const fv5 = leaks.reduce((acc, l) => acc + calculateFutureValue(l.amount, l.frequency, 5), 0);
    const fv10 = leaks.reduce((acc, l) => acc + calculateFutureValue(l.amount, l.frequency, 10), 0);
    const fv20 = leaks.reduce((acc, l) => acc + calculateFutureValue(l.amount, l.frequency, 20), 0);

    const monthlyTotal = leaks.reduce((acc, l) => {
      if (l.frequency === 'monthly') return acc + l.amount;
      if (l.frequency === 'yearly') return acc + (l.amount / 12);
      if (l.frequency === 'weekly') return acc + (l.amount * 4.33);
      return acc;
    }, 0);

    return { fv5, fv10, fv20, monthlyTotal };
  }, [leaks]);

  return (
    <div className="min-h-screen bg-[#050505] text-white p-6 lg:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <header className="space-y-4">
          <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold uppercase tracking-widest">
            <TrendingDown className="w-4 h-4" />
            <span>Optimizador de Capital</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-black tracking-tight">Leak Finder.</h1>
          <p className="text-zinc-500 max-w-2xl text-lg leading-relaxed">
            Identifica tus "fugas" de dinero y visualiza cuánto tendrías si las invirtieras en el mercado hoy mismo.
            El costo de oportunidad es la diferencia entre la riqueza y la supervivencia.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Form & List */}
          <div className="lg:col-span-2 space-y-8">
            <section className="p-8 rounded-[32px] bg-zinc-900/40 border border-white/5 backdrop-blur-xl">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Plus className="w-5 h-5 text-emerald-400" />
                Registrar nueva fuga
              </h2>
              <form onSubmit={addLeak} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-600 font-bold mb-2">Nombre del Gasto</label>
                  <input
                    type="text"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    placeholder="Ej: Netflix, Google One, GYM, etc. "
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-600 font-bold mb-2">Monto (USD)</label>
                  <input
                    type="number"
                    value={newAmount || ''}
                    onChange={e => setNewAmount(parseFloat(e.target.value))}
                    placeholder="0"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-600 font-bold mb-2">Frecuencia</label>
                  <select
                    value={newFreq}
                    onChange={e => setNewFreq(e.target.value as Frequency)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors appearance-none"
                  >
                    <option value="monthly" className="bg-zinc-950 text-white">Mensual</option>
                    <option value="yearly" className="bg-zinc-950 text-white">Anual</option>
                    <option value="weekly" className="bg-zinc-950 text-white">Semanal</option>
                  </select>
                </div>
                <button type="submit" className="md:col-span-4 mt-2 bg-emerald-500 text-black font-bold py-4 rounded-2xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/10">
                  Analizar Impacto
                </button>
              </form>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-bold text-zinc-600 uppercase tracking-widest">Tus Fugas Detectadas ({leaks.length})</h3>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {leaks.map((l) => (
                    <motion.div
                      key={l.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="p-5 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-between group hover:bg-white/[0.08] transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
                          <AlertTriangle className="w-4 h-4 text-red-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white">{l.name}</h4>
                          <span className="text-[10px] text-zinc-500 uppercase font-black">{l.frequency}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="text-xl font-black text-red-400">-{formatCurrency(l.amount)}</span>
                        <button
                          onClick={() => removeLeak(l.id)}
                          className="p-2 rounded-xl bg-white/5 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {leaks.length === 0 && (
                  <div className="p-12 text-center border border-dashed border-white/10 rounded-[32px]">
                    <p className="text-zinc-600 italic">No hay fugas registradas. ¡Tu flujo de caja parece sano!</p>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Results Analysis */}
          <div className="space-y-8">
            <div className="p-10 rounded-[40px] bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <TrendingUp className="w-32 h-32" />
              </div>
              <div className="relative z-10">
                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] mb-4 block">Costo Mensual Total</span>
                <p className="text-5xl font-black text-white">{formatCurrency(totals.monthlyTotal)}</p>
                <p className="mt-4 text-sm text-zinc-400 leading-relaxed">
                  Si redireccionas este capital al mercado, estarías construyendo la siguiente fortuna:
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { years: 5, value: totals.fv5, icon: Clock, color: 'text-zinc-400' },
                { years: 10, value: totals.fv10, icon: TrendingUp, color: 'text-blue-400' },
                { years: 20, value: totals.fv20, icon: DollarSign, color: 'text-emerald-400' }
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-between hover:scale-[1.02] transition-transform cursor-default">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl bg-white/5 ${item.color}`}>
                      <item.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs text-zinc-500 font-bold block uppercase tracking-widest">En {item.years} años</span>
                      <span className={`text-2xl font-black ${item.color}`}>{formatCurrency(item.value)}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-zinc-800" />
                </div>
              ))}
            </div>

            <div className="p-8 rounded-3xl bg-blue-500/5 border border-blue-500/10">
              <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-4">Métrica de Libertad</h4>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Eliminar estas fugas equivale a inyectar <span className="text-white font-bold">{formatCurrency(totals.monthlyTotal * 12)} anuales</span> de capital sistémico a tu portafolio.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 4px; }
      `}</style>
    </div>
  );
}
