import React from 'react';
import { ResponsiveContainer, Cell, PieChart, Pie, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { DollarSign, ArrowUpRight, ArrowDownRight, Wallet, Target, AlertTriangle } from 'lucide-react';
import type { Transaction, Budget } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
}

export const Dashboard: React.FC<DashboardProps> = ({ transactions, budgets }) => {
  // 1. Calculate general summaries
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // 2. Prepare Category Data for PieChart
  const expenseByCategory = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc: { [key: string]: number }, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

  const pieData = Object.keys(expenseByCategory).map(key => ({
    name: key,
    value: expenseByCategory[key]
  })).sort((a, b) => b.value - a.value);

  // Theme colors for pie chart slice
  const COLORS = ['#a855f7', '#6366f1', '#ec4899', '#f43f5e', '#06b6d4', '#3b82f6', '#10b981', '#f59e0b'];

  // 3. Prepare Daily/Weekly Trend for BarChart
  // Get last 7 days transaction data
  const getLast7DaysData = () => {
    const data: { [date: string]: { income: number; expense: number } } = {};
    
    // Initialise last 7 days
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      data[dateStr] = { income: 0, expense: 0 };
    }

    transactions.forEach(t => {
      if (data[t.date]) {
        if (t.type === 'income') data[t.date].income += t.amount;
        else data[t.date].expense += t.amount;
      }
    });

    return Object.keys(data).map(date => {
      const [,, d] = date.split('-');
      return {
        name: `${d}일`,
        수입: data[date].income,
        지출: data[date].expense
      };
    });
  };

  const barData = getLast7DaysData();

  // 4. Budget Alerts
  const budgetAlerts = budgets.map(b => {
    const spent = expenseByCategory[b.category] || 0;
    const ratio = b.limit > 0 ? (spent / b.limit) * 100 : 0;
    return {
      category: b.category,
      limit: b.limit,
      spent,
      ratio
    };
  }).filter(b => b.ratio >= 80);

  // Format currency
  const formatWon = (value: number) => {
    return new Intl.NumberFormat('ko-KR', { style: 'currency', currency: 'KRW' }).format(value);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* 1. Summary Cards */}
      <div className="grid-cols-dashboard">
        {/* Balance Card */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ background: 'var(--primary-gradient)', padding: '12px', borderRadius: '12px' }}>
            <Wallet size={24} color="white" />
          </div>
          <div>
            <div style={{ color: 'var(--color-gray)', fontSize: '0.85rem', fontWeight: 600 }}>현재 잔액</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0' }} className={balance >= 0 ? '' : 'text-gradient-secondary'}>
              {formatWon(balance)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-gray)' }}>수입과 지출의 정산액</div>
          </div>
          <div style={{ position: 'absolute', right: '-10px', bottom: '-10px', opacity: 0.05 }}>
            <Wallet size={120} />
          </div>
        </div>

        {/* Income Card */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ background: 'var(--green-gradient)', padding: '12px', borderRadius: '12px' }}>
            <ArrowUpRight size={24} color="white" />
          </div>
          <div>
            <div style={{ color: 'var(--color-gray)', fontSize: '0.85rem', fontWeight: 600 }}>이번 달 총 수입</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0', color: 'var(--color-green)' }}>
              {formatWon(totalIncome)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-green)', display: 'flex', alignItems: 'center', gap: '2px' }}>
              수입 항목 자동 산출 완료
            </div>
          </div>
        </div>

        {/* Expense Card */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '20px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ background: 'var(--secondary-gradient)', padding: '12px', borderRadius: '12px' }}>
            <ArrowDownRight size={24} color="white" />
          </div>
          <div>
            <div style={{ color: 'var(--color-gray)', fontSize: '0.85rem', fontWeight: 600 }}>이번 달 총 지출</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, margin: '4px 0', color: 'var(--color-secondary)' }}>
              {formatWon(totalExpense)}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-secondary)' }}>
              소비 내역 자동 분류 완료
            </div>
          </div>
        </div>
      </div>

      {/* 2. Budget Alerts */}
      {budgetAlerts.length > 0 && (
        <div className="glass-card" style={{ padding: '20px', borderLeft: '5px solid #f43f5e', background: 'rgba(244, 63, 94, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <AlertTriangle color="#f43f5e" size={20} />
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f43f5e' }}>예산 초과 주의 알림</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {budgetAlerts.map(alert => (
              <div key={alert.category} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                <span style={{ fontWeight: 500 }}>[{alert.category}] 카테고리 예산의 <strong style={{ color: '#f43f5e' }}>{alert.ratio.toFixed(0)}%</strong>를 사용했습니다.</span>
                <span style={{ color: 'var(--color-gray)' }}>
                  {formatWon(alert.spent)} / {formatWon(alert.limit)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Charts Area */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '20px' }}>
        
        {/* Category Share Chart */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '380px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Target size={18} color="var(--color-primary)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>카테고리별 지출 비율</h3>
          </div>
          
          {pieData.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gray)', fontSize: '0.9rem' }}>
              표시할 지출 내역이 없습니다.
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '50%', height: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: any) => formatWon(Number(val) || 0)}
                      contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '8px', overflowY: 'auto', maxHeight: '250px', paddingRight: '4px' }}>
                {pieData.map((item, idx) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span style={{ color: 'var(--color-gray)' }}>{item.name}</span>
                    </div>
                    <span style={{ fontWeight: 600 }}>{formatWon(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Weekly Trend Chart */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '380px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <DollarSign size={18} color="var(--color-cyan)" />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>최근 7일 수입 / 지출 추이</h3>
          </div>
          
          <div style={{ flex: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="var(--color-gray)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--color-gray)" fontSize={11} tickLine={false} />
                <Tooltip 
                  formatter={(val: any) => formatWon(Number(val) || 0)}
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Legend iconSize={10} wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar dataKey="수입" fill="var(--color-green)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="지출" fill="var(--color-secondary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
