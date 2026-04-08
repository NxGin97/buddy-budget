export type ExpenseCategory = 
  | 'Food' 
  | 'Transport' 
  | 'Entertainment' 
  | 'Bills' 
  | 'Shopping' 
  | 'Health' 
  | 'Other'
  | string; 

export type ExpenseType = 'personal' | 'shared';

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: ExpenseType;
  sharedAccountId?: string;
  userId: string;
  createdAt: string;
}

export interface SharedAccount {
  id: string;
  name: string;
  members: string[];
  color: string;
  createdBy: string;
}

export interface User {
  id: string;
  name: string;
}

export interface CategoryBudget {
  id: string;
  category: string;
  limit: number;
  type: 'amount' | 'percentage'; // Fixed amount or % of income
  percentage?: number;
}

export interface CustomCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  userId: string;
}

export interface Notification {
  id: string;
  type: 'expense' | 'budget_warning';
  message: string;
  read: boolean;
  createdAt: string;
  expenseId?: string;
  categoryBudgetId?: string;
}

export interface MonthlyIncome {
  month: string;
  amount: number; // Base monthly income
}

export interface IncomeEntry {
  id: string;
  amount: number;
  description: string;
  date: string;
  userId: string;
  createdAt: string;
}

export interface SharedIncome {
  month: string; 
  totalAmount: number;
  contributions: Record<string, number>; 
}


export const CATEGORY_COLORS: Record<string, string> = {
  Food: '#81C784',       
  Transport: '#64B5F6',  
  Entertainment: '#BA68C8', 
  Bills: '#FFB74D',    
  Shopping: '#F06292',  
  Health: '#4DD0E1',    
  Other: '#AED581',      
};

export const CATEGORY_ICONS: Record<string, string> = {
  Food: '🍽️',
  Transport: '🚗',
  Entertainment: '🎬',
  Bills: '📄',
  Shopping: '🛍️',
  Health: '🏥',
  Other: '📌',
};

export const DEFAULT_CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Bills', 'Shopping', 'Health', 'Other'];