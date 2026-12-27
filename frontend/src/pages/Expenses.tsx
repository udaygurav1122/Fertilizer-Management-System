import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '../data/mockData';
import { api } from '../services/api';

const AddExpenseModal = ({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState('Transport');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setSaving(true);
    try {
      await api.createExpense({
        date,
        category,
        amount: Number(amount),
        payment_method: paymentMethod,
        description: description.trim(),
      });
      toast.success('Expense saved to database');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save expense');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-md" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Add Expense</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">Expense Number</label><input className="form-input" value="Auto-generated" readOnly style={{ background: 'var(--gray-50)' }} /></div>
            <div className="form-group"><label className="form-label">Date *</label><input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Category *</label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option>Transport</option><option>Labour</option><option>Warehouse</option>
                <option>Electricity</option><option>Maintenance</option><option>Packaging</option><option>Other</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Amount (Rs.) *</label><input className="form-input" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" /></div>
          </div>
          <div className="form-group"><label className="form-label">Payment Method</label>
            <select className="form-select" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Card</option></select>
          </div>
          <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe the expense..." /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Expense'}</button>
        </div>
      </div>
    </div>
  );
};

const categoryColors: Record<string, { bg: string; color: string; icon: string }> = {
  Transport: { bg: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)', color: '#1e40af', icon: '🚛' },
  Labour: { bg: 'linear-gradient(135deg, #f3e8ff 0%, #e9d5ff 100%)', color: '#7e22ce', icon: '👷' },
  Warehouse: { bg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', color: '#92400e', icon: '🏭' },
  Electricity: { bg: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)', color: '#c2410c', icon: '⚡' },
  Maintenance: { bg: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', color: '#374151', icon: '🔧' },
  Packaging: { bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)', color: '#047857', icon: '📦' },
  Other: { bg: 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)', color: '#4b5563', icon: '📋' },
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Expenses: React.FC = () => {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadExpenses = useCallback(async () => {
    try {
      const list = await api.getExpenses();
      setExpenses(list);
    } catch (err) {
      console.error('Failed to load expenses:', err);
    }
  }, []);

  useEffect(() => {
    loadExpenses();
  }, [loadExpenses]);

  const categories = ['All', 'Transport', 'Labour', 'Warehouse', 'Electricity', 'Maintenance', 'Packaging', 'Other'];
  const filtered = expenses.filter(e =>
    (filterCat === 'All' || e.category === filterCat) &&
    ((e.description || '').toLowerCase().includes(search.toLowerCase()) || (e.expense_number || '').toLowerCase().includes(search.toLowerCase()))
  );

  const totalExpenses = expenses.reduce((a, e) => a + Number(e.amount || 0), 0);
  const categoryTotals = categories.slice(1).map(cat => ({
    category: cat,
    total: expenses.filter(e => e.category === cat).reduce((a, e) => a + Number(e.amount || 0), 0),
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const totalCount = filtered.length;
  const totalPages = Math.max(Math.ceil(totalCount / rowsPerPage), 1);
  const startEntry = totalCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endEntry = Math.min(page * rowsPerPage, totalCount);
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const getPageNums = (): number[] => {
    const arr: number[] = [];
    if (totalPages <= 3) { for (let i = 1; i <= totalPages; i++) arr.push(i); }
    else if (page <= 2) arr.push(1, 2, 3);
    else if (page >= totalPages - 1) arr.push(totalPages - 2, totalPages - 1, totalPages);
    else arr.push(page - 1, page, page + 1);
    return arr;
  };

  const navBtn = (dis: boolean): React.CSSProperties => ({
    minWidth: 30, height: 30, borderRadius: 6, border: '1px solid var(--border)',
    background: 'var(--white)', cursor: dis ? 'not-allowed' : 'pointer',
    color: dis ? 'var(--gray-300)' : 'var(--gray-600)',
    fontSize: 12, fontWeight: 700, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
  });

  const pageNumBtn = (cur: boolean): React.CSSProperties => ({
    width: 30, height: 30, borderRadius: 6, border: '1px solid',
    borderColor: cur ? '#059669' : 'var(--border)',
    background: cur ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
    color: cur ? '#fff' : 'var(--gray-600)',
    fontSize: 13, fontWeight: 700, cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: cur ? '0 2px 8px rgba(16, 185, 129, 0.35)' : 'none',
  });

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '5px 12px', borderRadius: 20, border: '1.5px solid',
    borderColor: active ? '#059669' : 'var(--border)',
    background: active ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
    color: active ? '#fff' : 'var(--text-secondary)',
    fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
    boxShadow: active ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none',
    transition: 'var(--transition)',
  });

  const th: React.CSSProperties = {
    padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700,
    color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px',
    background: 'var(--gray-50)', borderBottom: '2px solid var(--border)', whiteSpace: 'nowrap'
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Expenses</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Track and manage shop expenses &middot; {totalCount} records</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)} id="add-expense-btn" style={{ flexShrink: 0 }}>
          + Add Expense
        </button>
      </div>

      {/* KPI & Category Breakdown */}
      <div className="grid-2" style={{ marginBottom: 20 }}>
        <div style={{
          background: 'linear-gradient(135deg, #065f46 0%, #047857 60%, #064e3b 100%)',
          borderRadius: 14, padding: '20px 24px', color: 'white', display: 'flex', alignItems: 'center', gap: 16,
          boxShadow: '0 8px 24px rgba(4, 120, 87, 0.25)', border: '1px solid rgba(167, 243, 208, 0.2)'
        }}>
          <div style={{ fontSize: 36 }}>💸</div>
          <div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Expenses</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: 'white', marginTop: 2 }}>{formatCurrency(totalExpenses)}</div>
          </div>
        </div>
        <div className="form-row">
          {categoryTotals.slice(0, 4).map(({ category, total }) => {
            const cfg = categoryColors[category] || categoryColors.Other;
            return (
              <div key={category} style={{ background: cfg.bg, borderRadius: 12, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid rgba(0,0,0,0.06)' }}>
                <span style={{ fontSize: 20 }}>{cfg.icon}</span>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase' }}>{category}</div>
                  <div style={{ fontWeight: 700, color: cfg.color, fontSize: 14 }}>{formatCurrency(total)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search expenses by number or description..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="expense-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categories.map(c => (
            <button key={c} style={chipStyle(filterCat === c)} onClick={() => { setFilterCat(c); setPage(1); }}>{c}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Expense No', 'Category', 'Date', 'Amount', 'Payment Method', 'Description', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No expenses found</td></tr>
              ) : paginated.map((e, idx) => {
                const cfg = categoryColors[e.category] || categoryColors.Other;
                return (
                  <tr key={e.id} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={ev => (ev.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                    onMouseLeave={ev => (ev.currentTarget as HTMLElement).style.background = ''}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, color: 'var(--emerald-700)', fontSize: 13 }}>{e.expense_number}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{ background: cfg.bg, color: cfg.color, padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {cfg.icon} {e.category}
                      </span>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 13 }}>{formatDate(e.date)}</td>
                    <td style={{ padding: '11px 14px' }}><strong style={{ fontSize: 14 }}>{formatCurrency(e.amount)}</strong></td>
                    <td style={{ padding: '11px 14px' }}><span className="badge badge-info">{e.payment_method}</span></td>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{e.description}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>Receipt</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Showing {startEntry} to {endEntry} of {totalCount} entries</span>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <button onClick={() => setPage(1)} disabled={page === 1} style={navBtn(page === 1)}>First</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={navBtn(page === 1)}>Prev</button>
            {getPageNums().map(n => <button key={n} onClick={() => setPage(n)} style={pageNumBtn(page === n)}>{n}</button>)}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} style={navBtn(page >= totalPages)}>Next</button>
            <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} style={navBtn(page >= totalPages)}>Last</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Rows per page:</span>
            <select value={rowsPerPage} onChange={ev => { setRowsPerPage(Number(ev.target.value)); setPage(1); }} style={{ padding: '4px 8px', height: 32, borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, cursor: 'pointer' }}>
              {ROWS_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </div>

      {showAdd && <AddExpenseModal onClose={() => setShowAdd(false)} onSaved={loadExpenses} />}
    </div>
  );
};

export default Expenses;
