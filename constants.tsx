
import { Category, TransactionType, Recurrence, AppState, Vault } from './types';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Alimentação', icon: 'fa-utensils', color: '#EF4444' },
  { id: '2', name: 'Transporte', icon: 'fa-car-side', color: '#3B82F6' },
  { id: '3', name: 'Moradia', icon: 'fa-house', color: '#10B981' },
  { id: '4', name: 'Lazer', icon: 'fa-gamepad', color: '#8B5CF6' },
  { id: '5', name: 'Compras', icon: 'fa-bag-shopping', color: '#F59E0B' },
  { id: '6', name: 'Saúde', icon: 'fa-heart-pulse', color: '#EC4899' },
  { id: '7', name: 'Salário', icon: 'fa-money-bill-trend-up', color: '#059669' },
  { id: '8', name: 'Outros', icon: 'fa-ellipsis', color: '#64748B' },
];

export const DEFAULT_VAULTS: Vault[] = [
  { id: 'v1', name: 'Investimentos', amount: 0, icon: 'fa-chart-line', color: '#818cf8', type: 'INVESTMENT' },
  { id: 'v2', name: 'Cofrinho da Meta', amount: 0, icon: 'fa-piggy-bank', color: '#f472b6', type: 'GOAL' },
  { id: 'v3', name: 'Reserva de Emergência', amount: 0, icon: 'fa-shield-halved', color: '#2dd4bf', type: 'RESERVE' },
];

export const INITIAL_STATE: AppState = {
  transactions: [],
  categories: DEFAULT_CATEGORIES,
  goals: [],
  vaults: DEFAULT_VAULTS,
  budgetLimits: {},
  currency: 'R$',
};
