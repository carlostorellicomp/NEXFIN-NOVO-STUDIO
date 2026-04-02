
import React, { useState } from 'react';
import { SavingsGoal } from '../types';

interface GoalsProps {
  goals: SavingsGoal[];
  onAddGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  onUpdateGoal: (id: string, amount: number) => void;
  onDeleteGoal: (id: string) => void;
  currency: string;
}

const Goals: React.FC<GoalsProps> = ({ goals, onAddGoal, onUpdateGoal, onDeleteGoal, currency }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTarget, setNewTarget] = useState('');
  const [newDeadline, setNewDeadline] = useState('');
  const [newColor, setNewColor] = useState('#6366f1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newTarget) return;

    onAddGoal({
      name: newName,
      targetAmount: parseFloat(newTarget),
      currentAmount: 0,
      deadline: newDeadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      color: newColor,
      icon: 'fa-bullseye'
    });

    setNewName('');
    setNewTarget('');
    setIsAdding(false);
  };

  const calculateDaysLeft = (deadline: string) => {
    const diff = new Date(deadline).getTime() - new Date().getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <i className="fas fa-crosshairs text-indigo-500"></i>
          Objetivos
        </h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${isAdding ? 'bg-white/5 text-slate-500' : 'bg-indigo-600 text-white neon-glow-indigo'}`}
        >
          {isAdding ? 'Cancelar' : 'Nova Meta'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl space-y-6 animate-in fade-in slide-in-from-top-4 backdrop-blur-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Designação do Objetivo</label>
              <input 
                type="text" 
                value={newName}
                onChange={e => setNewName(e.target.value)}
                placeholder="Ex: Reserva de Emergência"
                className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder:text-slate-700"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Valor Alvo</label>
                <input 
                  type="number" 
                  value={newTarget}
                  onChange={e => setNewTarget(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">Prazo Final</label>
                <input 
                  type="date" 
                  value={newDeadline}
                  onChange={e => setNewDeadline(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-xs"
                />
              </div>
            </div>
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/20 active:scale-95 transition-all">
            ATIVAR MISSÃO
          </button>
        </form>
      )}

      <div className="space-y-6">
        {goals.length === 0 && !isAdding ? (
          <div className="text-center py-20 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10">
            <i className="fas fa-bullseye text-4xl mb-4 text-slate-700"></i>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-[0.2em]">Sem objetivos ativos</p>
          </div>
        ) : (
          goals.map(goal => {
            const progress = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            const daysLeft = calculateDaysLeft(goal.deadline);
            
            return (
              <div key={goal.id} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 shadow-xl relative overflow-hidden group backdrop-blur-md">
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 blur-2xl group-hover:bg-white/10 transition-all"></div>
                
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-xl" style={{ backgroundColor: goal.color, filter: `drop-shadow(0 0 10px ${goal.color}66)` }}>
                      <i className={`fas ${goal.icon} text-xl`}></i>
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-100 tracking-tight">{goal.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        <p className="text-[9px] text-slate-500 uppercase font-black tracking-widest">
                          {daysLeft > 0 ? `${daysLeft} dias restantes` : 'Prazo atingido'}
                        </p>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => onDeleteGoal(goal.id)}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <i className="fas fa-trash-can"></i>
                  </button>
                </div>

                <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-3">
                  <span className="text-slate-500">Progresso da Meta</span>
                  <span className="text-slate-200">{progress.toFixed(1)}%</span>
                </div>

                <div className="h-2.5 bg-black/30 rounded-full overflow-hidden mb-6 relative border border-white/5">
                  <div 
                    className="h-full transition-all duration-1000 ease-out relative"
                    style={{ width: `${progress}%`, backgroundColor: goal.color, boxShadow: `0 0 12px ${goal.color}88` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_2s_infinite]"></div>
                  </div>
                </div>

                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Acumulado</p>
                    <p className="text-lg font-black text-slate-100">{currency}{goal.currentAmount.toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Valor Alvo</p>
                    <p className="text-lg font-black text-slate-400">{currency}{goal.targetAmount.toLocaleString()}</p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/5 flex gap-2">
                  {[50, 100].map(val => (
                    <button
                      key={val}
                      onClick={() => onUpdateGoal(goal.id, val)}
                      className="flex-1 py-3 rounded-xl bg-white/5 text-slate-300 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all border border-white/5"
                    >
                      +{currency}{val}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      const val = prompt('Valor para aporte na meta?');
                      if (val) onUpdateGoal(goal.id, parseFloat(val));
                    }}
                    className="w-12 h-12 rounded-xl bg-indigo-600/10 text-indigo-400 flex items-center justify-center hover:bg-indigo-600 hover:text-white transition-all border border-indigo-500/20 shadow-lg"
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
                
                {progress >= 100 && (
                  <div className="absolute top-4 right-4 rotate-12">
                    <span className="bg-emerald-500 text-slate-950 text-[9px] font-black px-3 py-1 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.5)] tracking-widest">META ALCANÇADA</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Goals;
