import { useState, useEffect } from 'react';
import { LayoutDashboard, Receipt, FileSpreadsheet, Settings as SettingsIcon, AlertCircle } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { FileUploader } from './components/FileUploader';
import { LedgerTable } from './components/LedgerTable';
import { Settings } from './components/Settings';
import type { Transaction, Budget } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'uploader' | 'table' | 'settings'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [apiKey, setApiKey] = useState<string>('');

  // 1. Load Data from LocalStorage on mount
  useEffect(() => {
    try {
      const storedTransactions = localStorage.getItem('smart_ledger_transactions');
      if (storedTransactions) {
        setTransactions(JSON.parse(storedTransactions));
      } else {
        // Mock default data for first-time premium experience
        const mockData: Transaction[] = [
          {
            id: 'mock-1',
            date: new Date().toISOString().split('T')[0],
            description: '스타벅스 강남대로점',
            amount: 5900,
            type: 'expense',
            category: '식비',
            paymentMethod: '체크카드',
            memo: '아이스 아메리카노 테이크아웃'
          },
          {
            id: 'mock-2',
            date: new Date().toISOString().split('T')[0],
            description: '카카오페이(월세)',
            amount: 450000,
            type: 'expense',
            category: '주거/통신',
            paymentMethod: '계좌이체',
            memo: '6월 월세 송금'
          },
          {
            id: 'mock-3',
            date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0],
            description: '구글 마인드 테크 주식회사',
            amount: 3200000,
            type: 'income',
            category: '급여',
            paymentMethod: '계좌이체',
            memo: '정기 급여 지급'
          },
          {
            id: 'mock-4',
            date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
            description: '네이버쇼핑(티셔츠)',
            amount: 32000,
            type: 'expense',
            category: '쇼핑',
            paymentMethod: '신용카드'
          }
        ];
        setTransactions(mockData);
        localStorage.setItem('smart_ledger_transactions', JSON.stringify(mockData));
      }

      const storedBudgets = localStorage.getItem('smart_ledger_budgets');
      if (storedBudgets) {
        setBudgets(JSON.parse(storedBudgets));
      } else {
        const defaultBudgets: Budget[] = [
          { category: '식비', limit: 500000 },
          { category: '쇼핑', limit: 300000 },
          { category: '교통비', limit: 150000 }
        ];
        setBudgets(defaultBudgets);
        localStorage.setItem('smart_ledger_budgets', JSON.stringify(defaultBudgets));
      }

      const storedApiKey = localStorage.getItem('smart_ledger_api_key');
      if (storedApiKey) {
        setApiKey(storedApiKey);
      }
    } catch (e) {
      console.error('Failed to load local storage data', e);
    }
  }, []);

  // 2. Save Transactions Helper
  const saveTransactions = (updatedList: Transaction[]) => {
    setTransactions(updatedList);
    localStorage.setItem('smart_ledger_transactions', JSON.stringify(updatedList));
  };

  // 3. Add Single Transaction
  const handleAddTransaction = (t: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...t,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    saveTransactions([newTransaction, ...transactions]);
  };

  // 4. Edit Transaction
  const handleEditTransaction = (id: string, updatedData: Partial<Transaction>) => {
    const updated = transactions.map(t => {
      if (t.id === id) {
        return { ...t, ...updatedData } as Transaction;
      }
      return t;
    });
    saveTransactions(updated);
  };

  // 5. Delete Transaction
  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter(t => t.id !== id);
    saveTransactions(updated);
  };

  // 6. Bulk Add Transactions from File Parser
  const handleTransactionsAdded = (newTxs: Partial<Transaction>[]) => {
    const preparedTxs: Transaction[] = newTxs.map(t => ({
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      date: t.date || new Date().toISOString().split('T')[0],
      description: t.description || '가계부 내역',
      amount: t.amount || 0,
      type: t.type || 'expense',
      category: t.category || '기타 지출',
      paymentMethod: t.paymentMethod || '체크카드',
      memo: t.memo || '',
      sourceFile: t.sourceFile
    }));

    saveTransactions([...preparedTxs, ...transactions]);
  };

  // 7. Save API Key
  const handleSaveApiKey = (key: string) => {
    setApiKey(key);
    localStorage.setItem('smart_ledger_api_key', key);
  };

  // 8. Save Budgets
  const handleSaveBudgets = (updatedBudgets: Budget[]) => {
    setBudgets(updatedBudgets);
    localStorage.setItem('smart_ledger_budgets', JSON.stringify(updatedBudgets));
  };

  // 9. Export JSON Data
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(
      JSON.stringify({ transactions, budgets, apiKey }, null, 2)
    );
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `smart_ledger_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // 10. Import JSON Data
  const handleImportData = (file: File): Promise<void> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target?.result as string);
          if (parsed && Array.isArray(parsed.transactions)) {
            saveTransactions(parsed.transactions);
            if (Array.isArray(parsed.budgets)) {
              setBudgets(parsed.budgets);
              localStorage.setItem('smart_ledger_budgets', JSON.stringify(parsed.budgets));
            }
            if (typeof parsed.apiKey === 'string') {
              setApiKey(parsed.apiKey);
              localStorage.setItem('smart_ledger_api_key', parsed.apiKey);
            }
            resolve();
          } else {
            reject(new Error('JSON 파일에 올바른 transactions 정보가 포함되어 있지 않습니다.'));
          }
        } catch (err) {
          reject(new Error('JSON 파싱 오류가 발생했습니다. 파일 형식을 확인해 주세요.'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  };

  // 11. Clear all local storage & memory state
  const handleClearAllData = () => {
    setTransactions([]);
    setBudgets([]);
    setApiKey('');
    localStorage.removeItem('smart_ledger_transactions');
    localStorage.removeItem('smart_ledger_budgets');
    localStorage.removeItem('smart_ledger_api_key');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Dynamic Header Layout */}
      <header style={{ borderBottom: '1px solid var(--color-border)', backdropFilter: 'blur(20px)', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '16px 20px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'var(--primary-gradient)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>₩</span>
            </div>
            <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.025em' }}>
              Smart <span className="text-gradient-primary">Ledger</span>
            </h1>
          </div>

          {/* Main Tab Switcher */}
          <nav className="tab-list" style={{ minWidth: '320px' }}>
            <button 
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={16} /> 대시보드
            </button>
            
            <button 
              className={`tab-btn ${activeTab === 'uploader' ? 'active' : ''}`}
              onClick={() => setActiveTab('uploader')}
            >
              <Receipt size={16} /> 자료 분석
            </button>

            <button 
              className={`tab-btn ${activeTab === 'table' ? 'active' : ''}`}
              onClick={() => setActiveTab('table')}
            >
              <FileSpreadsheet size={16} /> 전체 내역
            </button>

            <button 
              className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <SettingsIcon size={16} /> 설정
            </button>
          </nav>

        </div>
      </header>

      {/* Main Container Wrapper */}
      <main style={{ flex: 1, maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '24px 20px' }}>
        
        {/* API Key Missing Notification Banner */}
        {activeTab === 'uploader' && !apiKey && (
          <div className="glass-card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: '10px', borderLeft: '4px solid #f59e0b', background: 'rgba(245, 158, 11, 0.05)', marginBottom: '20px', fontSize: '0.85rem' }}>
            <AlertCircle color="#f59e0b" size={16} />
            <span style={{ color: 'var(--color-gray)' }}>
              현재 Tesseract.js (로컬 기본 OCR) 모드로 작동 중입니다. 이미지 분석의 정확도를 대폭 향상시키려면 
              <button 
                onClick={() => setActiveTab('settings')} 
                style={{ background: 'transparent', border: 'none', color: 'var(--color-primary)', textDecoration: 'underline', cursor: 'pointer', fontWeight: 600, padding: '0 4px' }}
              >
                설정 탭
              </button>
              에서 Gemini API Key를 저장해 주세요.
            </span>
          </div>
        )}

        {/* Tab Render Switch */}
        {activeTab === 'dashboard' && (
          <Dashboard 
            transactions={transactions} 
            budgets={budgets} 
          />
        )}

        {activeTab === 'uploader' && (
          <FileUploader 
            apiKey={apiKey} 
            onTransactionsAdded={handleTransactionsAdded} 
          />
        )}

        {activeTab === 'table' && (
          <LedgerTable 
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onEditTransaction={handleEditTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        )}

        {activeTab === 'settings' && (
          <Settings 
            apiKey={apiKey}
            onSaveApiKey={handleSaveApiKey}
            budgets={budgets}
            onSaveBudgets={handleSaveBudgets}
            onExportData={handleExportData}
            onImportData={handleImportData}
            onClearAllData={handleClearAllData}
          />
        )}

      </main>

      {/* Modern Footer Layout */}
      <footer style={{ borderTop: '1px solid var(--color-border)', padding: '20px 0', marginTop: '40px', fontSize: '0.8rem', color: 'var(--color-gray)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>© {new Date().getFullYear()} Smart Ledger. All rights reserved.</div>
          <div>개인정보 및 가계부 데이터는 사용자의 기기에 암호화되지 않은 채 로컬 브라우저(LocalStorage)에만 보존됩니다.</div>
        </div>
      </footer>

    </div>
  );
}

export default App;
