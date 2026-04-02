
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
} from 'recharts';
import { Transaction, Category, TransactionType, Vault } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  categories: Category[];
  currency: string;
  vaults: Vault[];
  onNavigateToAssistant?: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, categories, currency, vaults, onNavigateToAssistant }) => {
  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalBalance = income - expense;
    const allocated = vaults.reduce((sum, v) => sum + v.amount, 0);
    
    return { income, expense, balance: totalBalance, available: totalBalance - allocated };
  }, [transactions, vaults]);

  const monthlyData = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const days = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      income: 0,
      expense: 0
    }));

    transactions.forEach(t => {
      const [year, month, day] = t.date.split('-').map(Number);
      const tDate = new Date(year, month - 1, day);
      
      if (tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear) {
        const dayIdx = tDate.getDate() - 1;
        if (dayIdx >= 0 && dayIdx < days.length) {
          if (t.type === TransactionType.INCOME) days[dayIdx].income += t.amount;
          else days[dayIdx].expense += t.amount;
        }
      }
    });

    return days;
  }, [transactions]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/90 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Dia {label}</p>
          <p className="text-sm font-bold text-[#00b8d2]">
            {currency}{payload[0].value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-xl backdrop-blur-md relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500/50"></div>
          <p className="text-[10px] text-emerald-400 font-black uppercase tracking-[0.2em] mb-2">Entradas</p>
          <p className="text-2xl font-black text-slate-100 truncate">
            {currency}{stats.income.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-xl backdrop-blur-md relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-1 h-full bg-rose-500/50"></div>
          <p className="text-[10px] text-rose-400 font-black uppercase tracking-[0.2em] mb-2">Saídas</p>
          <p className="text-2xl font-black text-slate-100 truncate">
            {currency}{stats.expense.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      <div className="flex justify-center py-4">
        <button 
          onClick={onNavigateToAssistant}
          className="group relative flex items-center gap-6 px-8 py-3 bg-gradient-to-tr from-indigo-500 via-purple-600 to-indigo-700 border-2 border-white/20 rounded-full shadow-[0_0_30px_rgba(99,102,241,0.5)] hover:shadow-[0_0_45px_rgba(99,102,241,0.7)] transition-all duration-500 transform active:scale-95 overflow-hidden"
        >
          <div className="relative w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center text-white border border-white/30 group-hover:rotate-[15deg] transition-transform duration-500 shrink-0">
            <i className="fa-solid fa-plus text-lg"></i>
          </div>
          <div className="relative">
            <span className="text-white font-black text-sm uppercase tracking-[0.35em] leading-none drop-shadow-md">Lançamento</span>
          </div>
          <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shimmer_2s_infinite]"></div>
        </button>
      </div>

      <div className="bg-gradient-to-br from-[#00b8d2] via-[#009fb7] to-[#007aa9] p-8 rounded-[3rem] text-white shadow-[0_25px_55px_-15px_rgba(0,184,210,0.4)] relative overflow-hidden group">
        <div className="absolute top-[-30%] right-[-20%] w-72 h-72 bg-white/20 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700 pointer-events-none"></div>
        <div className="relative flex flex-col gap-10">
          <div className="flex flex-col gap-10">
            <div className="min-w-0">
              <p className="text-cyan-50/80 text-[11px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Saldo Total</p>
              <p className="text-4xl sm:text-5xl font-black tracking-tighter drop-shadow-lg break-all leading-none">
                {currency}{Math.abs(stats.balance).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="min-w-0 border-t border-white/20 pt-8">
              <p className="text-emerald-100/90 text-[11px] font-black uppercase tracking-[0.4em] mb-2 opacity-80">Disponível</p>
              <p className="text-3xl sm:text-4xl font-black text-white drop-shadow-lg break-all leading-none">
                {currency}{Math.abs(stats.available).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
          <div className="flex">
            <span className="bg-[#ffffff20] px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest backdrop-blur-md border border-white/20 flex items-center gap-3 shadow-inner">
              <i className="fa-solid fa-microchip text-cyan-200 text-sm"></i>
              Gestão Inteligente
            </span>
          </div>
        </div>
      </div>

      <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 shadow-xl backdrop-blur-md">
        <div className="flex justify-between items-center mb-8">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#00b8d2]"></span>
            Fluxo Diário
          </h3>
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Tempo Real</span>
        </div>
        <div className="h-64 -ml-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#475569', fontWeight: 700 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: '#475569', fontWeight: 700 }} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
              <Bar dataKey="expense" fill="url(#neonGradient)" radius={[6, 6, 6, 6]} barSize={12} />
              <defs>
                <linearGradient id="neonGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00b8d2" />
                  <stop offset="100%" stopColor="#007aa9" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
