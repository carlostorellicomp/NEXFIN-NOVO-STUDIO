
import React, { useState, useMemo } from 'react';
import { Transaction, TransactionType, Recurrence, Category } from '../types';

interface FixedViewProps {
  transactions: Transaction[];
  categories: Category[];
  onAddTransaction: (t: Partial<Transaction>) => void;
  onUpdateTransaction: (id: string, updates: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
  currency: string;
}

const FixedView: React.FC<FixedViewProps> = ({ transactions, categories, onAddTransaction, onUpdateTransaction, onDeleteTransaction, currency }) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [catId, setCatId] = useState('3'); // Padrão: Moradia
  const [recurrence, setRecurrence] = useState<Recurrence>(Recurrence.MONTHLY);

  const fixedItems = useMemo(() => {
    return transactions.filter(t => t.isFixed);
  }, [transactions]);

  const handleStartEdit = (item: Transaction) => {
    setEditingId(item.id);
    setType(item.type);
    setDescription(item.description);
    setAmount(item.amount.toString());
    setDate(item.date);
    setCatId(item.categoryId);
    setRecurrence(item.recurrence);
    setIsFormOpen(true);
  };

  const handleCancel = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setDescription('');
    setAmount('');
    const now = new Date();
    setDate(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount || !date) return;

    const transactionData: Partial<Transaction> = {
      description,
      amount: parseFloat(amount),
      type,
      date,
      categoryId: catId,
      isFixed: true,
      recurrence,
    };

    if (editingId) {
      onUpdateTransaction(editingId, transactionData);
    } else {
      onAddTransaction(transactionData);
    }

    handleCancel();
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <i className="fas fa-calendar-check text-indigo-500"></i>
          Fixos & Recorrentes
        </h2>
        {!isFormOpen && (
          <button 
            onClick={() => { setIsFormOpen(true); setEditingId(null); }}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-900/40 active:scale-95"
          >
            Adicionar
          </button>
        )}
      </div>

      {isFormOpen && (
        <form onSubmit={handleSubmit} className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 space-y-6 animate-in fade-in slide-in-from-top-4 backdrop-blur-xl shadow-2xl">
          <h3 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
            <i className="fas fa-pen-nib"></i>
            {editingId ? 'Editar Lançamento' : 'Novo Lançamento Fixo'}
          </h3>
          
          <div className="flex bg-black/30 p-1 rounded-2xl border border-white/5">
            <button
              type="button"
              onClick={() => setType(TransactionType.EXPENSE)}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === TransactionType.EXPENSE ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(225,29,72,0.4)]' : 'text-slate-500'}`}
            >
              Gasto Fixo
            </button>
            <button
              type="button"
              onClick={() => setType(TransactionType.INCOME)}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${type === TransactionType.INCOME ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]' : 'text-slate-500'}`}
            >
              Receita Fixa
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Descrição</label>
              <input 
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ex: Aluguel, Internet, Salário..."
                className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-700 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Valor</label>
                <input 
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">
                  {type === TransactionType.EXPENSE ? 'Vencimento' : 'Recebimento'}
                </label>
                <input 
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Recorrência</label>
              <select 
                value={recurrence}
                onChange={e => setRecurrence(e.target.value as Recurrence)}
                className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 outline-none text-xs h-14"
              >
                <option value={Recurrence.DAILY}>Diário</option>
                <option value={Recurrence.WEEKLY}>Semanal</option>
                <option value={Recurrence.MONTHLY}>Mensal</option>
                <option value={Recurrence.YEARLY}>Anual</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              type="button" 
              onClick={handleCancel}
              className="flex-1 bg-white/5 text-slate-400 font-black py-4 rounded-2xl hover:bg-white/10 transition-all text-xs tracking-widest border border-white/5 uppercase"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="flex-[2] bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/20 transition-all hover:bg-indigo-500 active:scale-95 text-xs tracking-widest uppercase"
            >
              {editingId ? 'Salvar Alterações' : 'Ativar Recorrência'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {fixedItems.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-[2.5rem] border border-dashed border-white/10 animate-pulse">
            <i className="fas fa-clock-rotate-left text-4xl mb-4 text-slate-800"></i>
            <p className="text-xs font-black text-slate-700 uppercase tracking-widest">Aguardando compromissos fixos...</p>
          </div>
        ) : (
          fixedItems.map(t => {
            const cat = categories.find(c => c.id === t.categoryId) || categories[categories.length - 1];
            const isIncome = t.type === TransactionType.INCOME;
            const parts = t.date.split('-');
            const displayDay = parts.length === 3 ? parts[2] : '';

            return (
              <div key={t.id} className="group bg-white/5 p-6 rounded-[2.5rem] border border-white/10 flex items-center gap-5 transition-all hover:bg-white/10 hover:border-white/20 backdrop-blur-md relative overflow-hidden">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-xl" 
                  style={{ backgroundColor: cat.color, filter: `drop-shadow(0 0 10px ${cat.color}44)` }}
                >
                  <i className={`fas ${cat.icon} text-xl`}></i>
                </div>
                
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-slate-100 truncate text-sm tracking-tight">{t.description}</h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="bg-indigo-500/10 text-indigo-400 text-[8px] px-2 py-0.5 rounded-full font-black uppercase border border-indigo-500/20 tracking-widest">
                      {t.recurrence === Recurrence.MONTHLY ? `Dia ${displayDay}` : t.recurrence}
                    </span>
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">
                      {isIncome ? 'Recebimento' : 'Vencimento'}
                    </span>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end">
                  <p className={`text-base font-black tracking-tight ${isIncome ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {isIncome ? '+' : '-'}{currency}{t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                  <div className="flex gap-3 mt-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0">
                    <button 
                      onClick={() => handleStartEdit(t)}
                      className="text-[9px] text-indigo-400 font-black hover:text-indigo-300 uppercase tracking-widest"
                    >
                      Editar
                    </button>
                    <button 
                      onClick={() => onDeleteTransaction(t.id)}
                      className="text-[9px] text-rose-500 font-black hover:text-rose-400 uppercase tracking-widest"
                    >
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default FixedView;
