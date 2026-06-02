export interface Member {
  id: string;
  name: string;
  phone: string;
  address: string;
  joinedDate: string;
  pin: string;
  avatar?: string;
}

export type TransactionType = 'DEPOSIT' | 'WITHDRAWAL';

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number;
  date: string;
  notes: string;
}

export type UserRole = 'ADMIN' | 'MEMBER';

export interface CurrentUser {
  id: string;
  role: UserRole;
  name: string;
  memberId?: string;
}

export interface AppSettings {
  adminUsername: string;
  adminPin: string;
  appLogo?: string;
  appName?: string;
  organizationName?: string;
}

export interface SystemState {
  members: Member[];
  transactions: Transaction[];
  currentUser: CurrentUser | null;
  settings: AppSettings;
}
