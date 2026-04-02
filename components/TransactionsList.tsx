
import React, { useState } from 'react';
import { Transaction, Category, TransactionType } from '../types';

interface TransactionsListProps {
  transactions: Transaction[];
  categories: Category[];
  onDelete: (id: string) => void;
  currency: string;
}

const TransactionsList: React.FC<TransactionsListProps> = ({ transactions, categories, onDelete, currency }) => {
  const [filter, setFilter] = useState<TransactionType | 'TODOS'>('TODOS');

  const formatDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  };

  const filtered = transactions
    .filter(t => filter === 'TODOS' || t.type === filter)
    .sort((a, b) => new Date(b.date + 'T00:00:00').getTime() - new Date(a.date + 'T00:00:00').getTime());

  const getCategory = (id: string) => categories.find(c => c.id === id) || categories[categories.length - 1];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <i className="fa-solid fa-database text-indigo-500"></i>
          Registro Neural
        </h2>
        <div className="flex bg-white/5 border border-white/10 p-1.5 rounded-2xl backdrop-blur-md">
          {(['TODOS', TransactionType.EXPENSE, TransactionType.INCOME] as const).map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === type ? 'bg-indigo-600 text-white shadow-lg neon-glow-indigo' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {type === 'TODOS' ? 'Tudo' : type === TransactionType.INCOME ? 'Entradas' : 'Saídas'}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10">
            <i className="fa-solid fa-ghost text-4xl mb-4 text-slate-700"></i>
            <p className="text-sm font-bold text-slate-600 uppercase tracking-[0.2em]">Nenhum registro detectado</p>
          </div>
        ) : (
          filtered.map(t => {
            const cat = getCategory(t.categoryId);
            const isIncome = t.type === TransactionType.INCOME;
            return (
              <div key={t.id} className="group bg-white/5 p-5 rounded-[2rem] border border-white/10 flex items-center gap-5 transition-all hover:bg-white/10 hover:border-white/20 active:scale-[0.97] backdrop-blur-md relative overflow-hidden">
                <div 
                  className="absolute left-0 top-0 w-1.5 h-full opacity-50"
                  style={{ backgroundColor: cat.color }}
                ></div>
                
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xl transition-transform group-hover:rotate-6" 
                  style={{ backgroundColor: cat.color, filter: `drop-shadow(0 0 10px ${cat.color}66)` }}
                >
                  <i className={`fa-solid ${cat.icon} text-xl`}></i>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-100 truncate text-sm tracking-tight">{t.description}</h4>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{formatDate(t.date)}</span>
                    {t.isFixed && (
                      <span className="bg-indigo-500/10 text-indigo-400 text-[8px] px-2 py-0.5 rounded-full font-black uppercase border border-indigo-500/20 tracking-widest">Fixo</span>
                    )}
                  </div>
                </div>

                <div className="text-right flex flex-col items-end">
                  <p className={`text-base font-black tracking-tight ${isIncome ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.3)]' : 'text-rose-400 drop-shadow-[0_0_8px_rgba(251,113,133,0.3)]'}`}>
                    {isIncome ? '+' : '-'}{currency}{t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <button 
                    onClick={() => onDelete(t.id)}
                    className="mt-1 w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"
                  >
                    <i className="fa-solid fa-trash-can text-xs"></i>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TransactionsList;
