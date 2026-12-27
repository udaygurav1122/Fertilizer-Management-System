import React, { useState, useEffect } from 'react';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';

const ROWS_OPTIONS = [5, 10, 25, 50];

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [customerList, setCustomerList] = useState<any[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    Promise.all([
      api.getTransactions().catch(() => []),
      api.getCustomers().catch(() => []),
    ]).then(([txList, custList]) => {
      setTransactions(txList);
      setCustomerList(custList);
    });
  }, []);

  const customers = [{ id: 'all', name: 'All Customers' }, ...customerList.slice(0, 6).map(c => ({ id: String(c.id), name: c.name }))];

  const typeConfig: Record<string, { label: string; color: string; icon: string }> = {
    sale: { label: 'Sale', color: 'badge-info', icon: '🧾' },
    purchase: { label: 'Purchase', color: 'badge-purple', icon: '🛒' },
    payment_received: { label: 'Payment Received', color: 'badge-success', icon: '💰' },
    payment_made: { label: 'Payment Made', color: 'badge-danger', icon: '💸' },
    credit: { label: 'Credit', color: 'badge-success', icon: '✅' },
    refund: { label: 'Refund', color: 'badge-warning', icon: '↩️' },
    adjustment: { label: 'Adjustment', color: 'badge-gray', icon: '⚖️' },
  };

  const filtered = transactions.filter(t => {
    const custId = t.customer_id ?? t.customer?.id;
    if (selectedCustomer !== 'all' && String(custId) !== selectedCustomer) return false;
    if (filterType !== 'all' && t.type !== filterType) return false;
    return (t.description || '').toLowerCase().includes(search.toLowerCase()) || (t.reference || '').toLowerCase().includes(search.toLowerCase());
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(Math.ceil(totalCount / rowsPerPage), 1);
  const startEntry = totalCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endEntry = Math.min(page * rowsPerPage, totalCount);
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const totalAmount = transactions.reduce((a, t) => a + Number(t.amount || 0), 0);
  const debitAmount = transactions.filter(t => t.type === 'sale' || t.type === 'purchase').reduce((a, t) => a + Number(t.amount || 0), 0);
  const creditAmount = transactions.filter(t => t.type !== 'sale' && t.type !== 'purchase').reduce((a, t) => a + Number(t.amount || 0), 0);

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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Transactions</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Complete financial activity log for customers and suppliers &middot; {totalCount} transactions</p>
        </div>
        <button className="btn btn-primary" id="export-statement-btn" style={{ flexShrink: 0 }}>
          Export Statement
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Volume', value: formatCurrency(totalAmount), icon: 'time', color: 'emerald' },
          { label: 'Debit (Sales/Purchases)', value: formatCurrency(debitAmount), icon: 'warn', color: 'amber' },
          { label: 'Credit (Payments)', value: formatCurrency(creditAmount), icon: 'ok', color: 'blue' },
          { label: 'Total Logs', value: transactions.length, icon: 'box', color: 'purple' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Customer Filter Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
        {customers.map(c => (
          <button
            key={c.id}
            onClick={() => { setSelectedCustomer(c.id); setPage(1); }}
            style={{
              padding: '7px 14px', borderRadius: 10, border: '1.5px solid',
              borderColor: selectedCustomer === c.id ? '#059669' : 'var(--border)',
              background: selectedCustomer === c.id ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
              color: selectedCustomer === c.id ? '#fff' : 'var(--text-secondary)',
              fontWeight: 600, fontSize: 12, cursor: 'pointer', whiteSpace: 'nowrap',
              boxShadow: selectedCustomer === c.id ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none',
              transition: 'var(--transition)',
            }}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Customer Summary (if specific customer selected) */}
      {selectedCustomer !== 'all' && (() => {
        const c = customerList.find(cu => String(cu.id) === selectedCustomer);
        if (!c) return null;
        return (
          <div className="card" style={{ marginBottom: 16, padding: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
              <div className={`avatar avatar-lg ${getAvatarColor(c.id)}`}>{getInitials(c.name)}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 16 }}>{c.name}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{c.customer_id} &middot; {c.mobile}</div>
              </div>
            </div>
            <div className="grid-4">
              {[
                { l: 'Total Purchases', v: formatCurrency(c.total_purchases), c: 'var(--text-primary)' },
                { l: 'Total Paid', v: formatCurrency(c.total_paid), c: 'var(--emerald-600)' },
                { l: 'Outstanding', v: formatCurrency(c.outstanding), c: 'var(--amber-500)' },
                { l: 'Overdue', v: formatCurrency(c.overdue), c: 'var(--red-500)' },
              ].map(({ l, v, c: col }) => (
                <div key={l} style={{ background: 'var(--gray-50)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 3, fontWeight: 600, textTransform: 'uppercase' }}>{l}</div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: col }}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Search & Type filter */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search description, reference..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="transaction-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'All Types' },
            { id: 'sale', label: 'Sale' },
            { id: 'purchase', label: 'Purchase' },
            { id: 'payment_received', label: 'Payment In' },
            { id: 'payment_made', label: 'Payment Out' },
          ].map(t => (
            <button key={t.id} style={chipStyle(filterType === t.id)} onClick={() => { setFilterType(t.id); setPage(1); }}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Date', 'Description', 'Customer / Party', 'Type', 'Amount', 'Debit / Credit', 'Balance', 'Reference'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No transactions found</td></tr>
              ) : paginated.map((t, idx) => {
                const isDebit = t.type === 'sale' || t.type === 'purchase';
                const cfg = typeConfig[t.type] || { label: t.type, color: 'badge-gray', icon: '📝' };
                return (
                  <tr key={t.id} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13 }}>{formatDate(t.date)}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{cfg.icon} {t.description}</div>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      {t.customer ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className={`avatar avatar-sm ${getAvatarColor(t.customer.id)}`}>{getInitials(t.customer.name)}</div>
                          <span style={{ fontSize: 13, fontWeight: 500 }}>{t.customer.name}</span>
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)' }}>-</span>}
                    </td>
                    <td style={{ padding: '11px 14px' }}><span className={`badge ${cfg.color}`}>{cfg.label}</span></td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(t.amount)}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span style={{
                        display: 'inline-flex', padding: '3px 8px', borderRadius: 6,
                        background: isDebit ? '#FEE2E2' : '#DCFCE7',
                        color: isDebit ? '#991B1B' : '#166534',
                        fontWeight: 700, fontSize: 11
                      }}>
                        {isDebit ? 'Debit' : 'Credit'}
                      </span>
                    </td>
                    <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(t.balance)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--emerald-700)', fontFamily: 'monospace', fontWeight: 600 }}>{t.reference}</td>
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
            <select value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }} style={{ padding: '4px 8px', height: 32, borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, cursor: 'pointer' }}>
              {ROWS_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
