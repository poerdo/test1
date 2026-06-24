import React, { useState } from 'react';
import { Search, Plus, Edit2, Trash2, Calendar, Filter, ArrowUpDown } from 'lucide-react';
import { type Transaction, CATEGORIES, PAYMENT_METHODS } from '../types';

interface LedgerTableProps {
  transactions: Transaction[];
  onAddTransaction: (t: Omit<Transaction, 'id'>) => void;
  onEditTransaction: (id: string, t: Partial<Transaction>) => void;
  onDeleteTransaction: (id: string) => void;
}

export const LedgerTable: React.FC<LedgerTableProps> = ({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction
}) => {
  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Sort State
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Modal State
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);
  const [formDesc, setFormDesc] = useState('');
  const [formType, setFormType] = useState<'income' | 'expense'>('expense');
  const [formAmount, setFormAmount] = useState('');
  const [formCategory, setFormCategory] = useState(CATEGORIES.expense[0]);
  const [formPaymentMethod, setFormPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [formMemo, setFormMemo] = useState('');

  // Open Form for Adding
  const openAddModal = () => {
    setEditingId(null);
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormDesc('');
    setFormType('expense');
    setFormAmount('');
    setFormCategory(CATEGORIES.expense[0]);
    setFormPaymentMethod(PAYMENT_METHODS[0]);
    setFormMemo('');
    setShowFormModal(true);
  };

  // Open Form for Editing
  const openEditModal = (t: Transaction) => {
    setEditingId(t.id);
    setFormDate(t.date);
    setFormDesc(t.description);
    setFormType(t.type);
    setFormAmount(t.amount.toString());
    setFormCategory(t.category);
    setFormPaymentMethod(t.paymentMethod);
    setFormMemo(t.memo || '');
    setShowFormModal(true);
  };

  // Handle Type Change in Form (Update category list)
  const handleFormTypeChange = (type: 'income' | 'expense') => {
    setFormType(type);
    setFormCategory(CATEGORIES[type][0]);
  };

  // Handle Submit Form
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formDesc || !formAmount || parseFloat(formAmount) <= 0) return;

    const transactionData = {
      date: formDate,
      description: formDesc,
      amount: parseFloat(formAmount),
      type: formType,
      category: formCategory,
      paymentMethod: formPaymentMethod,
      memo: formMemo
    };

    if (editingId) {
      onEditTransaction(editingId, transactionData);
    } else {
      onAddTransaction(transactionData);
    }

    setShowFormModal(false);
  };

  // Toggle Sort direction
  const handleSort = (field: 'date' | 'amount') => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  // Filter and Sort Transactions
  const filteredTransactions = transactions
    .filter(t => {
      const matchSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.memo && t.memo.toLowerCase().includes(searchTerm.toLowerCase()));
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      const matchCategory = categoryFilter === 'all' || t.category === categoryFilter;
      const matchStartDate = !startDate || t.date >= startDate;
      const matchEndDate = !endDate || t.date <= endDate;

      return matchSearch && matchType && matchCategory && matchStartDate && matchEndDate;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else if (sortField === 'amount') {
        comparison = a.amount - b.amount;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

  // Calculate Subtotals for current filtered view
  const subtotalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const subtotalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // Format currency
  const formatWon = (value: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(value);
  };

  // Get active categories to filter based on type
  const filterCategories = typeFilter === 'all' 
    ? [...CATEGORIES.expense, ...CATEGORIES.income]
    : CATEGORIES[typeFilter];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Search & Filters Controls */}
      <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        
        {/* Row 1: Search and Manual Add */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '2px 10px', flex: 1, minWidth: '260px' }}>
            <Search size={18} color="var(--color-gray)" style={{ marginRight: '8px' }} />
            <input 
              type="text" 
              placeholder="내역 또는 메모 검색..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ background: 'transparent', border: 'none', width: '100%', outline: 'none', padding: '8px 0' }}
            />
          </div>
          
          <button className="btn btn-primary" onClick={openAddModal}>
            <Plus size={18} /> 수동 내역 추가
          </button>
        </div>

        {/* Row 2: Select Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', fontSize: '0.85rem' }}>
          
          {/* Type Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} color="var(--color-gray)" />
            <select 
              value={typeFilter} 
              onChange={(e) => {
                setTypeFilter(e.target.value as any);
                setCategoryFilter('all');
              }}
              style={{ padding: '6px 10px', fontSize: '0.85rem' }}
            >
              <option value="all">전체 수지</option>
              <option value="income">수입</option>
              <option value="expense">지출</option>
            </select>
          </div>

          {/* Category Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              style={{ padding: '6px 10px', fontSize: '0.85rem' }}
            >
              <option value="all">전체 카테고리</option>
              {filterCategories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Date Picker Range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' }}>
            <Calendar size={14} color="var(--color-gray)" />
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => setStartDate(e.target.value)}
              style={{ padding: '4px 8px', fontSize: '0.8rem' }}
            />
            <span style={{ color: 'var(--color-gray)' }}>~</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => setEndDate(e.target.value)}
              style={{ padding: '4px 8px', fontSize: '0.8rem' }}
            />
          </div>
        </div>
      </div>

      {/* Transactions Data Table */}
      <div className="glass-card" style={{ overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid var(--color-border)', height: '48px' }}>
                <th 
                  style={{ padding: '12px 16px', cursor: 'pointer', userSelect: 'none' }} 
                  onClick={() => handleSort('date')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    날짜 <ArrowUpDown size={14} color="var(--color-gray)" />
                  </div>
                </th>
                <th style={{ padding: '12px 16px' }}>내역</th>
                <th style={{ padding: '12px 16px' }}>유형</th>
                <th 
                  style={{ padding: '12px 16px', cursor: 'pointer', userSelect: 'none' }}
                  onClick={() => handleSort('amount')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    금액 <ArrowUpDown size={14} color="var(--color-gray)" />
                  </div>
                </th>
                <th style={{ padding: '12px 16px' }}>카테고리</th>
                <th style={{ padding: '12px 16px' }}>결제수단</th>
                <th style={{ padding: '12px 16px' }}>메모</th>
                <th style={{ padding: '12px 16px', textAlign: 'center' }}>동작</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '40px', textAlign: 'center', color: 'var(--color-gray)' }}>
                    일치하는 가계부 내역이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(t => (
                  <tr 
                    key={t.id} 
                    style={{ 
                      borderBottom: '1px solid rgba(255,255,255,0.03)', 
                      height: '52px',
                    }}
                  >
                    <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>{t.date}</td>
                    <td style={{ padding: '12px 16px', fontWeight: 500 }}>
                      {t.description}
                      {t.sourceFile && (
                        <span style={{ 
                          display: 'block', 
                          fontSize: '0.7rem', 
                          color: 'var(--color-cyan)',
                          marginTop: '2px'
                        }}>
                          📁 {t.sourceFile}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        background: t.type === 'income' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                        color: t.type === 'income' ? 'var(--color-green)' : 'var(--color-secondary)'
                      }}>
                        {t.type === 'income' ? '수입' : '지출'}
                      </span>
                    </td>
                    <td style={{ 
                      padding: '12px 16px', 
                      fontWeight: 700,
                      color: t.type === 'income' ? 'var(--color-green)' : '#f8fafc' 
                    }}>
                      {t.type === 'expense' ? '-' : '+'}{formatWon(t.amount)}
                    </td>
                    <td style={{ padding: '12px 16px' }}>{t.category}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-gray)' }}>{t.paymentMethod}</td>
                    <td style={{ padding: '12px 16px', color: 'var(--color-gray)', fontSize: '0.8rem', maxWidth: '150px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.memo || '-'}
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                        <button 
                          onClick={() => openEditModal(t)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-gray)' }}
                          title="수정"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => { if(confirm('정말 이 내역을 삭제하시겠습니까?')) onDeleteTransaction(t.id); }}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'rgba(244, 63, 94, 0.7)' }}
                          title="삭제"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer / Summary Bar */}
        <div style={{ 
          background: 'rgba(255,255,255,0.02)', 
          borderTop: '1px solid var(--color-border)', 
          padding: '16px 20px', 
          display: 'flex', 
          flexWrap: 'wrap', 
          justifyContent: 'flex-end', 
          gap: '24px',
          fontSize: '0.9rem',
          fontWeight: 600
        }}>
          <div>
            <span style={{ color: 'var(--color-gray)', marginRight: '8px' }}>필터링 수입:</span>
            <span style={{ color: 'var(--color-green)' }}>{formatWon(subtotalIncome)}</span>
          </div>
          <div>
            <span style={{ color: 'var(--color-gray)', marginRight: '8px' }}>필터링 지출:</span>
            <span style={{ color: 'var(--color-secondary)' }}>{formatWon(subtotalExpense)}</span>
          </div>
          <div style={{ borderLeft: '1px solid var(--color-border)', paddingLeft: '24px' }}>
            <span style={{ color: 'var(--color-gray)', marginRight: '8px' }}>소계:</span>
            <span className={subtotalIncome - subtotalExpense >= 0 ? '' : 'text-gradient-secondary'}>
              {formatWon(subtotalIncome - subtotalExpense)}
            </span>
          </div>
        </div>
      </div>

      {/* Manual Input / Edit Transaction Dialog Modal */}
      {showFormModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '20px'
        }}>
          <div className="glass-card" style={{
            width: '100%',
            maxWidth: '480px',
            padding: '24px',
            background: '#0f172a'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '20px' }}>
              {editingId ? '가계부 내역 수정' : '수동 가계부 입력'}
            </h3>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              
              {/* Transaction Type */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  type="button" 
                  className={`btn ${formType === 'expense' ? 'btn-danger' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => handleFormTypeChange('expense')}
                >
                  지출
                </button>
                <button 
                  type="button" 
                  className={`btn ${formType === 'income' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1, background: formType === 'income' ? 'var(--green-gradient)' : 'rgba(255, 255, 255, 0.08)' }}
                  onClick={() => handleFormTypeChange('income')}
                >
                  수입
                </button>
              </div>

              {/* Date */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>날짜</label>
                <input 
                  type="date" 
                  required
                  value={formDate} 
                  onChange={(e) => setFormDate(e.target.value)}
                />
              </div>

              {/* Description */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>내역 (상호명/내용)</label>
                <input 
                  type="text" 
                  placeholder="예: 스타벅스 강남점"
                  required
                  value={formDesc} 
                  onChange={(e) => setFormDesc(e.target.value)}
                />
              </div>

              {/* Amount */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>금액 (원)</label>
                <input 
                  type="number" 
                  placeholder="금액을 입력하세요"
                  required
                  min="1"
                  value={formAmount} 
                  onChange={(e) => setFormAmount(e.target.value)}
                />
              </div>

              {/* Category */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>카테고리</label>
                <select 
                  value={formCategory} 
                  onChange={(e) => setFormCategory(e.target.value)}
                >
                  {CATEGORIES[formType].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Payment Method */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>결제수단</label>
                <select 
                  value={formPaymentMethod} 
                  onChange={(e) => setFormPaymentMethod(e.target.value)}
                >
                  {PAYMENT_METHODS.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Memo */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--color-gray)', fontWeight: 500 }}>메모 (선택사항)</label>
                <textarea 
                  placeholder="간단한 메모 입력..."
                  value={formMemo} 
                  onChange={(e) => setFormMemo(e.target.value)}
                  rows={2}
                  style={{ resize: 'none' }}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowFormModal(false)}>
                  취소
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  {editingId ? '수정 완료' : '추가하기'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
