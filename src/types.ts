export type TransactionType = 'income' | 'expense';
export type AccountProfileType = 'student' | 'salaried';
export type BankAccountKind = 'salary' | 'savings' | 'current';
export type TransactionSource = 'manual' | 'statement';

export const TRANSACTION_CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Salary',
  'Other',
] as const;

export type TransactionCategory = (typeof TRANSACTION_CATEGORIES)[number];

export interface BankAccount {
  id: string;
  userId: string;
  bankId?: string;
  bankName: string;
  nickname: string;
  lastFour: string;
  accountKind: BankAccountKind;
  linkedAt: number;
  lastImportedAt?: number;
}

export interface NewBankAccountInput {
  bankId?: string;
  bankName: string;
  nickname: string;
  lastFour: string;
  accountKind: BankAccountKind;
}

export interface Transaction {
  id: string;
  userId: string;
  title: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  date: string; // YYYY-MM-DD
  createdAt: number;
  section?: AccountProfileType;
  bankAccountId?: string;
  bankLabel?: string;
  source?: TransactionSource;
  importFingerprint?: string;
}

export interface NewTransactionInput {
  title: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  date?: string;
  section?: AccountProfileType;
  bankAccountId?: string;
  bankLabel?: string;
  source?: TransactionSource;
  importFingerprint?: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  countryCode: string;
  accountType: AccountProfileType;
}

export interface FinancialSummary {
  income: number;
  expenses: number;
  balance: number;
}

export type BudgetCategoryKey = TransactionCategory | 'overall';

export interface BudgetLimit {
  id: string;
  userId: string;
  section: AccountProfileType;
  category: BudgetCategoryKey;
  monthlyLimit: number;
  updatedAt: number;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  section: AccountProfileType;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string; // YYYY-MM-DD
  createdAt: number;
}

export interface UpdateTransactionInput {
  title: string;
  amount: number;
  category: TransactionCategory;
  type: TransactionType;
  date: string;
}

export type AppView = 'overview' | 'insights' | 'transactions' | 'add' | 'guide';
