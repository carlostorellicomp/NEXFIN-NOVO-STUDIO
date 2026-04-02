
import React, { useState } from 'react';
import { Vault, Transaction, TransactionType } from '../types';

interface VaultManagerProps {
  vaults: Vault[];
  transactions: Transaction[];
  currency: string;
  onUpdateVault: (id: string, newAmount: number) => void;
}

const VaultManager: React.FC<VaultManagerProps> = ({ vaults, transactions, currency, onUpdateVault }) => {
  const [selectedVaultId, setSelectedVaultId] = useState<string | null>(null);
  const [transferAmount, setTransferAmount] = useState('');

  const totalBalance = transactions.reduce((sum, t) => 
    t.type === TransactionType.INCOME ? sum + t.amount : sum - t.amount, 0
  );

  const allocatedAmount = vaults.reduce((sum, v) => sum + v.amount, 0);
  const availableBalance = totalBalance - allocatedAmount;

  const handleTransfer = (type: 'IN' | 'OUT') => {
    if (!selectedVaultId || !transferAmount) return;
    const amount = parseFloat(transferAmount);
    if (isNaN(amount) || amount <= 0) return;

    const vault = vaults.find(v => v.id === selectedVaultId);
    if (!vault) return;

    if (type === 'IN' && amount > availableBalance) {
      alert('Saldo disponível insuficiente!');
      return;
    }
    if (type === 'OUT' && amount > vault.amount) {
      alert('Saldo no cofre insuficiente!');
      return;
    }

    const newAmount = type === 'IN' ? vault.amount + amount : vault.amount - amount;
    onUpdateVault(selectedVaultId, newAmount);
    setTransferAmount('');
    setSelectedVaultId(null);
  };

  return (
    <div className="space-y-8 pb-24 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
          <i className="fa-solid fa-vault text-[#00b8d2]"></i>
          Gestão de Saldos
        </h2>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Distribua seu capital em partições</p>
      </div>

      <div className="bg-white/5 border border-white/10 p-6 rounded-[2.5rem] backdrop-blur-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#007aa9]/10 blur-3xl"></div>
        <div className="grid grid-cols-2 gap-4 relative z-10">
          <div className="min-w-0">
            <p className="text-[9px] text-[#00b8d2] font-black uppercase tracking-widest mb-1 truncate">Saldo Total</p>
            <p className="text-xl font-black text-slate-100 break-words leading-tight">
              {currency}{totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
          <div className="text-right min-w-0">
            <p className="text-[9px] text-emerald-400 font-black uppercase tracking-widest mb-1 truncate">Disponível</p>
            <p className="text-xl font-black text-emerald-400 break-words leading-tight">
              {currency}{availableBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {vaults.map(vault => (
          <div 
            key={vault.id}
            onClick={() => setSelectedVaultId(vault.id === selectedVaultId ? null : vault.id)}
            className={`group p-5 rounded-[2rem] border transition-all cursor-pointer relative overflow-hidden ${
              selectedVaultId === vault.id ? 'bg-[#007aa9]/20 border-[#00b8d2]' : 'bg-white/5 border-white/10 hover:border-white/20'
            }`}
          >
            <div className="flex items-center gap-4">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg shrink-0"
                style={{ backgroundColor: vault.color, filter: `drop-shadow(0 0 8px ${vault.color}66)` }}
              >
                <i className={`fa-solid ${vault.icon} text-lg`}></i>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline gap-2 mb-1.5">
                  <h4 className="font-bold text-slate-100 text-sm truncate">{vault.name}</h4>
                  <p className="font-black text-slate-100 text-sm shrink-0">
                    {currency}{vault.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="h-1.5 bg-black/40 rounded-full overflow-hidden">
                  <div 
                    className="h-full transition-all duration-700"
                    style={{ 
                      width: `${Math.min((vault.amount / (totalBalance || 1)) * 100, 100)}%`,
                      backgroundColor: vault.color
                    }}
                  ></div>
                </div>
              </div>
            </div>

            {selectedVaultId === vault.id && (
              <div className="mt-6 pt-6 border-t border-white/10 animate-in slide-in-from-top-2 duration-300">
                <div className="flex gap-2">
                  <input 
                    type="number"
                    value={transferAmount}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    placeholder="Valor"
                    className="flex-1 min-w-0 bg-black/40 border border-white/10 rounded-xl px-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#00b8d2]"
                  />
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleTransfer('IN'); }}
                    className="shrink-0 whitespace-nowrap bg-emerald-600 text-white px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-emerald-500 transition-all active:scale-95"
                  >
                    Guardar
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleTransfer('OUT'); }}
                    className="shrink-0 whitespace-nowrap bg-rose-600 text-white px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-rose-500 transition-all active:scale-95"
                  >
                    Resgatar
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default VaultManager;
