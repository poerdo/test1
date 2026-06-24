import React, { useState } from 'react';
import { Key, Target, Database, Download, Upload, Trash2, Eye, EyeOff, Save } from 'lucide-react';
import { type Budget, CATEGORIES } from '../types';

interface SettingsProps {
  apiKey: string;
  onSaveApiKey: (key: string) => void;
  budgets: Budget[];
  onSaveBudgets: (budgets: Budget[]) => void;
  onExportData: () => void;
  onImportData: (file: File) => Promise<void>;
  onClearAllData: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  apiKey,
  onSaveApiKey,
  budgets,
  onSaveBudgets,
  onExportData,
  onImportData,
  onClearAllData
}) => {
  // 1. API Key State
  const [inputKey, setInputKey] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [apiSaveStatus, setApiSaveStatus] = useState('');

  // 2. Budget limits inputs state
  // We align with defined expense categories
  const expenseCategories = CATEGORIES.expense;
  const [tempBudgets, setTempBudgets] = useState<{ [category: string]: string }>(() => {
    const budgetMap: { [category: string]: string } = {};
    expenseCategories.forEach(cat => {
      const found = budgets.find(b => b.category === cat);
      budgetMap[cat] = found ? found.limit.toString() : '';
    });
    return budgetMap;
  });
  const [budgetSaveStatus, setBudgetSaveStatus] = useState('');

  // Save API Key
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveApiKey(inputKey.trim());
    setApiSaveStatus('Gemini API Key가 성공적으로 업데이트되었습니다.');
    setTimeout(() => setApiSaveStatus(''), 3000);
  };

  // Save Budgets limits
  const handleSaveBudgets = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedBudgets: Budget[] = expenseCategories.map(cat => ({
      category: cat,
      limit: parseFloat(tempBudgets[cat]) || 0
    })).filter(b => b.limit > 0);

    onSaveBudgets(updatedBudgets);
    setBudgetSaveStatus('카테고리별 한도 예산이 저장되었습니다.');
    setTimeout(() => setBudgetSaveStatus(''), 3000);
  };

  // Budget input change
  const handleBudgetChange = (cat: string, value: string) => {
    setTempBudgets(prev => ({
      ...prev,
      [cat]: value
    }));
  };

  // Handle file import
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (confirm('가계부 데이터를 불러오시겠습니까? 기존 데이터가 덮어씌워질 수 있습니다.')) {
        onImportData(file)
          .then(() => alert('데이터를 성공적으로 복구했습니다.'))
          .catch(err => alert(`가져오기 실패: ${err.message}`));
      }
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* SECTION 1: Gemini API Key Setup */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Key size={20} color="var(--color-primary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>AI 영수증 분석 설정 (Gemini API)</h3>
        </div>
        
        <p style={{ color: 'var(--color-gray)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '16px' }}>
          영수증 사진을 분석하여 품목명, 금액, 카테고리를 완벽히 파싱하기 위해 Gemini API Key가 필요합니다. 
          키는 브라우저 내부 LocalStorage에만 안전하게 저장되며 외부 서버로 전송되지 않습니다.
          키가 없으면 로컬 Tesseract.js OCR 모듈로 기본 동작합니다.
        </p>

        <form onSubmit={handleSaveApiKey} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '2px 10px' }}>
            <input 
              type={showKey ? 'text' : 'password'} 
              placeholder="AI 분석용 Gemini API Key 입력..." 
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              style={{ background: 'transparent', border: 'none', width: '100%', outline: 'none', padding: '8px 0' }}
            />
            <button 
              type="button" 
              onClick={() => setShowKey(!showKey)}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-gray)', display: 'flex', alignItems: 'center' }}
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-green)' }}>{apiSaveStatus}</span>
            <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <Save size={16} /> API Key 저장
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 2: Category Budget limits */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Target size={20} color="var(--color-secondary)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>카테고리별 월간 예산 한도 설정</h3>
        </div>
        
        <p style={{ color: 'var(--color-gray)', fontSize: '0.85rem', marginBottom: '16px' }}>
          각 지출 카테고리에 대한 월간 지출 한도를 정해 보세요. 예산의 80% 이상 소모 시 대시보드에 알림이 표시됩니다.
        </p>

        <form onSubmit={handleSaveBudgets}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '16px' }}>
            {expenseCategories.map(cat => (
              <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>{cat}</label>
                <input 
                  type="number" 
                  placeholder="예산 한도액(원)"
                  min="0"
                  value={tempBudgets[cat]} 
                  onChange={(e) => handleBudgetChange(cat, e.target.value)}
                  style={{ padding: '8px 12px', fontSize: '0.85rem' }}
                />
              </div>
            ))}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--color-green)' }}>{budgetSaveStatus}</span>
            <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <Save size={16} /> 예산 설정 저장
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 3: Data Backup / Restore & Clear */}
      <div className="glass-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Database size={20} color="var(--color-cyan)" />
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>데이터 보존 및 백업 관리</h3>
        </div>
        
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
          {/* Export Data */}
          <button className="btn btn-secondary" onClick={onExportData}>
            <Download size={16} /> 가계부 데이터 백업하기 (.json)
          </button>

          {/* Import Data */}
          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={16} /> 데이터 복구하기 (.json)
            <input 
              type="file" 
              accept=".json" 
              style={{ display: 'none' }} 
              onChange={handleFileImport}
            />
          </label>

          {/* Clear Data */}
          <button 
            className="btn btn-danger" 
            style={{ marginLeft: 'auto' }}
            onClick={() => {
              if (confirm('⚠️ 경고! 가계부의 모든 수지 데이터와 설정 내용이 영구히 삭제됩니다. 정말로 초기화하시겠습니까?')) {
                onClearAllData();
                alert('가계부가 정상적으로 초기화되었습니다.');
              }
            }}
          >
            <Trash2 size={16} /> 가계부 초기화하기
          </button>
        </div>
      </div>

    </div>
  );
};
