
import React, { useState, useEffect } from 'react';
import { AppState, Transaction, TransactionType, Recurrence, SavingsGoal, Vault } from './types';
import { INITIAL_STATE } from './constants';
import Assistant from './components/Assistant';
import Dashboard from './components/Dashboard';
import TransactionsList from './components/TransactionsList';
import Goals from './components/Goals';
import MonthlyView from './components/MonthlyView';
import FixedView from './components/FixedView';
import VaultManager from './components/VaultManager';

type View = 'ASSISTANT' | 'DASHBOARD' | 'TRANSACTIONS' | 'CONFIG' | 'GOALS' | 'MONTHLY' | 'FIXED' | 'VAULTS';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('fingemini_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...INITIAL_STATE, ...parsed };
    }
    return INITIAL_STATE;
  });
  
  const [currentView, setCurrentView] = useState<View>('DASHBOARD');
  const [notifications, setNotifications] = useState<string[]>([]);

  useEffect(() => {
    localStorage.setItem('fingemini_state', JSON.stringify(state));
    checkLimitsAndGoals();
  }, [state]);

  const checkLimitsAndGoals = () => {
    const newNotifications: string[] = [];
    const expenses = state.transactions.filter(t => t.type === TransactionType.EXPENSE);
    
    state.categories.forEach(cat => {
      if (cat.limit) {
        const spent = expenses
          .filter(t => t.categoryId === cat.id)
          .reduce((sum, t) => sum + t.amount, 0);
        if (spent > cat.limit) {
          newNotifications.push(`Limite excedido em ${cat.name}! Gastou ${state.currency}${spent.toFixed(0)} de ${state.currency}${cat.limit}`);
        }
      }
    });

    setNotifications(newNotifications);
  };

  const getTodayISO = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  const addTransaction = (t: Partial<Transaction>) => {
    const localDate = getTodayISO(); 
    
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      description: t.description || 'Nova Transação',
      amount: t.amount || 0,
      date: t.date || localDate,
      type: t.type || TransactionType.EXPENSE,
      categoryId: t.categoryId || '8',
      tags: t.tags || [],
      recurrence: t.recurrence || Recurrence.NONE,
      isFixed: t.isFixed || false,
    };

    setState(prev => ({
      ...prev,
      transactions: [newTransaction, ...prev.transactions]
    }));
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
  };

  const deleteTransaction = (id: string) => {
    setState(prev => ({
      ...prev,
      transactions: prev.transactions.filter(t => t.id !== id)
    }));
  };

  const updateVault = (id: string, amount: number) => {
    setState(prev => ({
      ...prev,
      vaults: prev.vaults.map(v => v.id === id ? { ...v, amount } : v)
    }));
  };

  const addGoal = (goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: Math.random().toString(36).substr(2, 9)
    };
    setState(prev => ({
      ...prev,
      goals: [...prev.goals, newGoal]
    }));
  };

  const updateGoalProgress = (id: string, amount: number) => {
    setState(prev => ({
      ...prev,
      goals: prev.goals.map(g => g.id === id ? { ...g, currentAmount: g.currentAmount + amount } : g)
    }));
  };

  const deleteGoal = (id: string) => {
    if (confirm('Deseja excluir esta meta?')) {
      setState(prev => ({
        ...prev,
        goals: prev.goals.filter(g => g.id !== id)
      }));
    }
  };

  const changeCurrency = (newCurrency: string) => {
    setState(prev => ({ ...prev, currency: newCurrency }));
  };

  const exportToCSV = () => {
    const headers = ['Data', 'Descricao', 'Valor', 'Tipo', 'Categoria', 'Fixo'];
    const rows = state.transactions.map(t => [
      t.date,
      t.description,
      t.amount,
      t.type,
      state.categories.find(c => c.id === t.categoryId)?.name || 'Outros',
      t.isFixed ? 'Sim' : 'Nao'
    ]);
    
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "financas.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col bg-[#020617] text-slate-100 overflow-x-hidden relative shadow-2xl">
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[30%] bg-[#007aa9]/10 blur-[100px] pointer-events-none rounded-full"></div>
      <div className="fixed bottom-[10%] right-[-10%] w-[40%] h-[30%] bg-[#00b8d2]/10 blur-[100px] pointer-events-none rounded-full"></div>

      <header className="px-6 pt-10 pb-6 flex items-center justify-between sticky top-0 bg-[#020617]/40 backdrop-blur-2xl z-50 border-b border-white/5">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight drop-shadow-sm">NexFin</h1>
          <p className="text-[10px] text-[#00b8d2] font-bold uppercase tracking-[0.2em]">Notorius Intelligence</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setCurrentView('CONFIG')}
            className={`w-10 h-10 rounded-2xl transition-all flex items-center justify-center border shadow-lg ${currentView === 'CONFIG' ? 'bg-[#007aa9] border-[#00b8d2] text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'}`}
          >
            <i className="fa-solid fa-gear"></i>
          </button>
          
          <button 
            onClick={() => setCurrentView('ASSISTANT')}
            className={`w-12 h-12 rounded-full transition-all flex items-center justify-center border-2 shadow-[0_0_25px_rgba(99,102,241,0.7)] transform active:scale-90 z-10 ${currentView === 'ASSISTANT' ? 'bg-indigo-600 text-white border-white' : 'bg-gradient-to-tr from-indigo-500 via-purple-600 to-indigo-700 text-white border-white/20'}`}
          >
            <i className="fa-solid fa-plus text-xl"></i>
          </button>

          <div className="relative">
            <button className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shadow-lg hover:bg-white/10 transition-all">
              <i className="fa-solid fa-bell"></i>
              {notifications.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-2 border-[#020617] text-[8px] flex items-center justify-center text-white font-black animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]">{notifications.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 pt-6 pb-32">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {currentView === 'DASHBOARD' && (
            <Dashboard 
              transactions={state.transactions} 
              categories={state.categories} 
              currency={state.currency} 
              vaults={state.vaults} 
              onNavigateToAssistant={() => setCurrentView('ASSISTANT')}
            />
          )}
          {currentView === 'VAULTS' && (
            <VaultManager vaults={state.vaults} transactions={state.transactions} currency={state.currency} onUpdateVault={updateVault} />
          )}
          {currentView === 'MONTHLY' && (
            <MonthlyView transactions={state.transactions} currency={state.currency} />
          )}
          {currentView === 'ASSISTANT' && (
            <div className="space-y-8">
              <Assistant onAddTransaction={addTransaction} categories={state.categories} currency={state.currency} />
              <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10 shadow-xl backdrop-blur-md relative overflow-hidden group">
                <h3 className="font-bold text-[#00b8d2] mb-3 flex items-center gap-2">
                   <i className="fa-solid fa-wand-magic-sparkles"></i>
                   Exemplos de comando
                </h3>
                <ul className="text-sm text-slate-400 space-y-3 font-medium">
                  <li className="flex items-start gap-2 hover:text-slate-200 transition-colors"><span className="text-[#007aa9]">•</span> "Gastei 35 reais com almoço hoje"</li>
                  <li className="flex items-start gap-2 hover:text-slate-200 transition-colors"><span className="text-[#007aa9]">•</span> "Recebi 4500 de salário fixo"</li>
                </ul>
              </div>
            </div>
          )}
          {currentView === 'TRANSACTIONS' && (
            <TransactionsList transactions={state.transactions} categories={state.categories} onDelete={deleteTransaction} currency={state.currency} />
          )}
          {currentView === 'FIXED' && (
            <FixedView transactions={state.transactions} categories={state.categories} onAddTransaction={addTransaction} onUpdateTransaction={updateTransaction} onDeleteTransaction={deleteTransaction} currency={state.currency} />
          )}
          {currentView === 'GOALS' && (
            <Goals goals={state.goals} onAddGoal={addGoal} onUpdateGoal={updateGoalProgress} onDeleteGoal={deleteGoal} currency={state.currency} />
          )}
          {currentView === 'CONFIG' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <i className="fa-solid fa-sliders text-[#00b8d2]"></i>
                Configurações
              </h2>
              <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10 shadow-2xl backdrop-blur-xl space-y-8">
                <div>
                  <label className="block text-xs font-bold text-[#00b8d2] uppercase tracking-widest mb-4">Moeda Padrão</label>
                  <div className="grid grid-cols-4 gap-3">
                    {['R$', '$', '€', '£'].map(curr => (
                      <button key={curr} onClick={() => changeCurrency(curr)} className={`py-4 rounded-2xl font-bold transition-all border ${state.currency === curr ? 'bg-[#007aa9] border-[#00b8d2] text-white shadow-[0_0_20px_rgba(0,122,169,0.4)] scale-105' : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'}`}>{curr}</button>
                    ))}
                  </div>
                </div>
                <hr className="border-white/5" />
                <div className="space-y-4">
                  <button onClick={exportToCSV} className="w-full py-4 bg-white/5 hover:bg-white/10 text-[#00b8d2] border border-[#00b8d2]/20 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95"><i className="fa-solid fa-file-export"></i> Exportar Relatório CSV</button>
                  <button onClick={() => { if(confirm('Tem certeza? Isso apagará todos os dados permanentemente.')) { setState(INITIAL_STATE); localStorage.removeItem('fingemini_state'); setCurrentView('DASHBOARD'); } }} className="w-full py-4 text-rose-400 font-bold text-xs bg-rose-500/10 border border-rose-500/20 rounded-2xl hover:bg-rose-500/20 transition-all"><i className="fa-solid fa-radiation mr-2"></i> REINICIAR SISTEMA</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <nav className="fixed bottom-6 left-6 right-6 max-w-md mx-auto bg-[#020617]/60 backdrop-blur-2xl border border-white/10 px-4 py-3 rounded-[2rem] flex justify-between items-center z-[100] shadow-2xl shadow-[#00b8d2]/10">
        <NavButton active={currentView === 'DASHBOARD'} onClick={() => setCurrentView('DASHBOARD')} icon="fa-chart-simple" label="Painel" />
        <NavButton active={currentView === 'VAULTS'} onClick={() => setCurrentView('VAULTS')} icon="fa-vault" label="Saldos" />
        <NavButton active={currentView === 'TRANSACTIONS'} onClick={() => setCurrentView('TRANSACTIONS')} icon="fa-list-ul" label="Atividades" />
        <NavButton active={currentView === 'FIXED'} onClick={() => setCurrentView('FIXED')} icon="fa-clock-rotate-left" label="Fixos" />
        <NavButton active={currentView === 'GOALS'} onClick={() => setCurrentView('GOALS')} icon="fa-bullseye" label="Metas" />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: string, label: string }> = ({ active, onClick, icon, label }) => (
  <button onClick={onClick} className={`flex flex-col items-center gap-1 min-w-[56px] flex-1 transition-all duration-300 ${active ? 'text-[#00b8d2] scale-110 drop-shadow-[0_0_8px_rgba(0,184,210,0.5)]' : 'text-slate-500 hover:text-slate-300'}`}>
    <i className={`fa-solid ${icon} text-lg`}></i>
    <span className="text-[8px] font-black uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
