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
import { m, AnimatePresence } from 'framer-motion';
import {
  Leak,
  Frequency,
  calculateFutureValue,
  formatCurrency
} from '@/lib/leak_utils';
import { DashboardSectionTabs } from '@/components/dashboard/dashboard-section-tabs';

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[var(--pv2-accent)] text-xs pv2-mono uppercase tracking-[0.14em]">
            <TrendingDown className="w-4 h-4" aria-hidden="true" />
            <span>Optimizador de Capital</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--pv2-ink-strong)]">
            Detector de Fugas Patrimoniales
          </h1>
          <p className="text-sm text-[var(--pv2-muted)] max-w-2xl">
            Calculá cuánto capital compuesto a largo plazo sacrificás en gastos recurrentes evitables.
          </p>
        </div>
        <DashboardSectionTabs group="diagnostico" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form & List */}
        <div className="lg:col-span-2 space-y-6">
          <section className="pv2-dash-panel p-6">
            <h2 className="text-base font-semibold text-[var(--pv2-ink-strong)] mb-5 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[var(--pv2-accent)]" aria-hidden="true" />
              Registrar nueva fuga
            </h2>
            <form onSubmit={addLeak} className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1.5">Nombre del Gasto</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ej: Suscripción duplicada"
                  className="w-full bg-black/40 border border-[var(--pv2-line-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1.5">Monto (USD)</label>
                <input
                  type="number"
                  value={newAmount || ''}
                  onChange={e => setNewAmount(parseFloat(e.target.value))}
                  placeholder="0"
                  className="w-full bg-black/40 border border-[var(--pv2-line-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] pv2-mono uppercase tracking-wider text-[var(--pv2-faint)] mb-1.5">Frecuencia</label>
                <select
                  value={newFreq}
                  onChange={e => setNewFreq(e.target.value as Frequency)}
                  className="w-full bg-black/40 border border-[var(--pv2-line-strong)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--pv2-ink-strong)] focus:outline-none focus:border-[var(--pv2-accent)] transition-colors appearance-none"
                >
                  <option value="monthly" className="bg-zinc-950 text-white">Mensual</option>
                  <option value="yearly" className="bg-zinc-950 text-white">Anual</option>
                  <option value="weekly" className="bg-zinc-950 text-white">Semanal</option>
                </select>
              </div>
              <button type="submit" className="md:col-span-4 mt-1 bg-[#f8faf8] text-[#080a09] font-semibold py-3 rounded-xl hover:bg-white transition-colors cursor-pointer">
                Analizar Impacto
              </button>
            </form>
          </section>

          <section className="space-y-3">
            <h3 className="text-xs pv2-mono text-[var(--pv2-faint)] uppercase tracking-widest">Fugas Detectadas ({leaks.length})</h3>
            <div className="space-y-2.5">
              <AnimatePresence mode="popLayout">
                {leaks.map((l) => (
                  <m.div
                    key={l.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="pv2-dash-panel px-4 py-3.5 flex items-center justify-between group hover:border-white/[0.15] transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-9 h-9 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-4 h-4 text-red-400" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-[var(--pv2-ink-strong)]">{l.name}</h4>
                        <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] uppercase">{l.frequency}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="text-base pv2-mono font-semibold text-red-400">-{formatCurrency(l.amount)}</span>
                      <button
                        type="button"
                        aria-label="Eliminar fuga"
                        onClick={() => removeLeak(l.id)}
                        className="p-2 rounded-lg bg-white/5 text-[var(--pv2-muted)] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </m.div>
                ))}
              </AnimatePresence>
              {leaks.length === 0 && (
                <div className="pv2-dash-panel p-10 text-center">
                  <p className="text-sm text-[var(--pv2-muted)]">No hay fugas registradas. Tu flujo de caja está limpio.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Results Analysis */}
        <div className="space-y-4">
          <div className="pv2-dash-stage p-6 space-y-2">
            <span className="text-[11px] pv2-mono font-medium text-[var(--pv2-accent)] uppercase tracking-wider block">Costo Mensual Total</span>
            <p className="text-3xl pv2-mono font-semibold text-[var(--pv2-ink-strong)]">{formatCurrency(totals.monthlyTotal)}</p>
            <p className="text-xs text-[var(--pv2-muted)] leading-relaxed pt-1">
              Costo de oportunidad al redireccionar este flujo a rendimiento compuesto:
            </p>
          </div>

          <div className="space-y-3">
            {[
              { years: 5, value: totals.fv5, icon: Clock, color: 'text-[var(--pv2-ink)]' },
              { years: 10, value: totals.fv10, icon: TrendingUp, color: 'text-[var(--pv2-champagne)]' },
              { years: 20, value: totals.fv20, icon: DollarSign, color: 'text-[var(--pv2-positive)]' }
            ].map((item, i) => (
              <div key={i} className="pv2-dash-panel p-4 flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className={`p-2 rounded-lg bg-white/[0.04] ${item.color}`}>
                    <item.icon className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-[11px] pv2-mono text-[var(--pv2-faint)] block uppercase">En {item.years} años</span>
                    <span className={`text-lg pv2-mono font-semibold ${item.color}`}>{formatCurrency(item.value)}</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--pv2-faint)]" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="pv2-dash-well p-4">
            <h4 className="text-[11px] pv2-mono text-[var(--pv2-accent)] uppercase tracking-wider mb-1.5">Métrica de Libertad</h4>
            <p className="text-xs text-[var(--pv2-muted)] leading-relaxed">
              Eliminar estas fugas equivale a liberar <span className="text-[var(--pv2-ink-strong)] font-semibold">{formatCurrency(totals.monthlyTotal * 12)} anuales</span> para invertir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
