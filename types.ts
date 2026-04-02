
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE'
}

export enum Recurrence {
  NONE = 'NONE',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY'
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  limit?: number;
}

export interface Vault {
  id: string;
  name: string;
  amount: number;
  icon: string;
  color: string;
  type: 'INVESTMENT' | 'GOAL' | 'RESERVE';
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: TransactionType;
  categoryId: string;
  tags: string[];
  recurrence: Recurrence;
  isFixed: boolean;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  color: string;
  icon: string;
}

export interface AppState {
  transactions: Transaction[];
  categories: Category[];
  goals: SavingsGoal[];
  vaults: Vault[];
  budgetLimits: Record<string, number>;
  currency: string;
}
