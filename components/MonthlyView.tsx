
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { Transaction, TransactionType } from '../types';

interface MonthlyViewProps {
  transactions: Transaction[];
  currency: string;
}

const MonthlyView: React.FC<MonthlyViewProps> = ({ transactions, currency }) => {
  const chartData = useMemo(() => {
    const months: Record<string, { month: string, income: number, expense: number, date: Date }> = {};
    const monthNames = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

    transactions.forEach(t => {
      const [year, month] = t.date.split('-').map(Number);
      const key = `${year}-${month}`;
      if (!months[key]) {
        months[key] = {
          month: `${monthNames[month - 1]}/${year.toString().slice(-2)}`,
          income: 0,
          expense: 0,
          date: new Date(year, month - 1, 1)
        };
      }
      if (t.type === TransactionType.INCOME) months[key].income += t.amount;
      else months[key].expense += t.amount;
    });

    return Object.values(months).sort((a, b) => a.date.getTime() - b.date.getTime()).slice(-6);
  }, [transactions]);

  return (
    <div className="space-y-6 pb-24">
      <h2 className="text-xl font-bold text-slate-100">Comparativo Mensal</h2>
      
      <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 h-96 shadow-xl">
        <p className="text-xs font-bold text-slate-500 uppercase mb-6">Últimos 6 meses</p>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20, right: 0, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
            <Tooltip 
              cursor={{ fill: '#1e293b' }}
              contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
            />
            <Legend iconType="circle" />
            <Bar dataKey="income" name="Entradas" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="expense" name="Saídas" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-3">
        {chartData.map((data, i) => (
          <div key={i} className="bg-slate-900 p-4 rounded-2xl border border-slate-800 flex justify-between items-center">
            <div>
              <p className="font-bold text-slate-100">{data.month}</p>
              <p className="text-xs text-slate-500">Saldo: {currency}{(data.income - data.expense).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-green-500">+{currency}{data.income.toLocaleString()}</p>
              <p className="text-sm font-bold text-red-500">-{currency}{data.expense.toLocaleString()}</p>
            </div>
          </div>
        )).reverse()}
      </div>
    </div>
  );
};

export default MonthlyView;
