export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  paymentMethod: string;
  memo?: string;
  sourceFile?: string;
}

export interface Budget {
  category: string;
  limit: number;
}

export interface LedgerSummary {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export const CATEGORIES = {
  expense: ['식비', '교통비', '쇼핑', '주거/통신', '의료/건강', '금융/보험', '문화/여가', '기타 지출'],
  income: ['급여', '보너스', '부업', '금융소득', '기타 수입']
};

export const PAYMENT_METHODS = ['신용카드', '체크카드', '계좌이체', '현금', '기타'];
