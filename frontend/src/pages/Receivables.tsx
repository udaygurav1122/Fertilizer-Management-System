import React, { useState, useEffect } from 'react';
import { formatCurrency, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';
import type { Customer } from '../types';

const ROWS_OPTIONS = [5, 10, 25, 50];

const Receivables: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  useEffect(() => {
    api.getCustomers().then(setCustomers).catch(err => console.error('Failed to load receivables:', err));
  }, []);

  const totalOutstanding = customers.reduce((a, c) => a + Number(c.outstanding || 0), 0);
  const totalOverdue = customers.reduce((a, c) => a + Number(c.overdue || 0), 0);

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || (c.mobile || '').includes(search);
    if (filterStatus === 'overdue') return matchSearch && c.overdue > 0;
    if (filterStatus === 'due') return matchSearch && c.outstanding > 0 && c.overdue === 0;
    if (filterStatus === 'paid') return matchSearch && c.outstanding === 0;
    return matchSearch && c.outstanding > 0;
  });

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

  const getStatusBadge = (c: Customer) => {
    if (c.outstanding === 0) return <span className="badge badge-success">✓ Paid</span>;
    if (c.overdue > 0) return <span className="badge badge-danger">⚠ Overdue</span>;
    return <span className="badge badge-warning">⏰ Due</span>;
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Receivables</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage outstanding amounts and overdue payments &middot; {totalCount} records</p>
        </div>
        <button className="btn btn-primary" id="bulk-remind-btn" style={{ flexShrink: 0 }}>
          Send Bulk Reminders
        </button>
      </div>

      {/* KPI Banner with Rich Emerald Gradient */}
      <div className="stat-grid" style={{
        background: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #064e3b 100%)',
        borderRadius: 14, padding: '22px 26px', color: 'white', marginBottom: 20,
        boxShadow: '0 8px 24px rgba(4, 120, 87, 0.25)', border: '1px solid rgba(167, 243, 208, 0.2)'
      }}>
        {[
          { label: 'Total Outstanding', value: formatCurrency(totalOutstanding), icon: '💰' },
          { label: 'Total Overdue', value: formatCurrency(totalOverdue), icon: '⚠️' },
          { label: 'Due (Not Overdue)', value: formatCurrency(totalOutstanding - totalOverdue), icon: '⏰' },
          { label: 'Customers With Dues', value: String(customers.filter(c => c.outstanding > 0).length), icon: '👥' },
        ].map(({ label, value, icon }) => (
          <div key={label}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{icon}</div>
            <div style={{ fontSize: 11, opacity: 0.75, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 2 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search customers by name or mobile..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="receivable-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            ['all', 'All With Dues'],
            ['overdue', 'Overdue'],
            ['due', 'Due'],
            ['paid', 'Paid']
          ].map(([val, label]) => (
            <button key={val} style={chipStyle(filterStatus === val)} onClick={() => { setFilterStatus(val); setPage(1); }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Customer', 'Total Purchases', 'Total Paid', 'Outstanding', 'Overdue Amount', 'Credit Limit', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No receivables found</td></tr>
              ) : paginated.map((c, idx) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border)', background: c.overdue > 0 ? 'rgba(239,68,68,0.03)' : undefined }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = c.overdue > 0 ? 'rgba(239,68,68,0.03)' : ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className={`avatar ${getAvatarColor(c.id)}`}>{getInitials(c.name)}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.mobile} &middot; {c.village}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px', fontWeight: 600, fontSize: 13 }}>{formatCurrency(c.total_purchases)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(c.total_paid)}</td>
                  <td style={{ padding: '11px 14px', color: c.outstanding > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 700, fontSize: 14 }}>
                    {formatCurrency(c.outstanding)}
                  </td>
                  <td style={{ padding: '11px 14px', color: c.overdue > 0 ? 'var(--red-500)' : 'var(--text-secondary)', fontWeight: c.overdue > 0 ? 700 : 400, fontSize: 13 }}>
                    {c.overdue > 0 ? formatCurrency(c.overdue) : '-'}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 12 }}>{formatCurrency(c.credit_limit)}</div>
                    <div className="progress-bar" style={{ marginTop: 4, height: 5, borderRadius: 3, background: 'var(--gray-200)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', background: 'var(--amber-500)', width: `${Math.min(100, (c.outstanding / c.credit_limit) * 100)}%` }}></div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>{getStatusBadge(c)}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>Pay</button>
                      <button className="btn btn-sm btn-ghost" style={{ padding: '5px 9px', borderRadius: 8 }}>Remind</button>
                    </div>
                  </td>
                </tr>
              ))}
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

export default Receivables;
