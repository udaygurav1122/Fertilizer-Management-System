import React, { useState, useEffect } from 'react';
import { formatCurrency } from '../data/mockData';
import { api } from '../services/api';

const ReportCard = ({ title, icon, color, onClick }: { title: string; icon: string; color: string; onClick: () => void }) => (
  <button
    onClick={onClick}
    style={{
      background: 'var(--white)', border: '1.5px solid var(--border)', borderRadius: 12, padding: '16px 18px',
      display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', transition: 'var(--transition)',
      width: '100%', textAlign: 'left', fontFamily: 'inherit',
    }}
    onMouseEnter={e => {
      const t = e.currentTarget as HTMLElement;
      t.style.borderColor = '#059669';
      t.style.background = 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)';
      t.style.transform = 'translateY(-2px)';
      t.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.15)';
    }}
    onMouseLeave={e => {
      const t = e.currentTarget as HTMLElement;
      t.style.borderColor = 'var(--border)';
      t.style.background = 'var(--white)';
      t.style.transform = 'none';
      t.style.boxShadow = 'none';
    }}
  >
    <div style={{ width: 40, height: 40, borderRadius: 10, background: `var(--${color}-100, #ecfdf5)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{icon}</div>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-primary)' }}>{title}</div>
      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Click to view report</div>
    </div>
    <div style={{ color: '#059669', fontSize: 16, fontWeight: 700 }}>→</div>
  </button>
);

const ROWS_OPTIONS = [5, 10, 25, 50];

const Reports: React.FC = () => {
  const [customers, setCustomers] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [activeReport, setActiveReport] = useState<string | null>('Customer Purchase Report');
  const dateFrom = '2026-09-01';
  const dateTo = '2026-09-30';
  const [reportGroup, setReportGroup] = useState('Sales');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');

  useEffect(() => {
    Promise.all([
      api.getCustomers().catch(() => []),
      api.getSales().catch(() => []),
      api.getExpenses().catch(() => []),
    ]).then(([cList, sList, eList]) => {
      setCustomers(cList);
      setSales(sList);
      setExpenses(eList);
    });
  }, []);

  const totalSales = sales.reduce((a, s) => a + Number(s.total_amount || 0), 0);
  const totalCollected = sales.reduce((a, s) => a + Number(s.paid_amount || 0), 0);
  const totalOutstanding = sales.reduce((a, s) => a + Number(s.outstanding_amount || 0), 0);
  const totalExpenses = expenses.reduce((a, e) => a + Number(e.amount || 0), 0);
  const profit = totalCollected - totalExpenses;

  const reportGroups = [
    {
      group: 'Sales',
      title: '🧾 Sales Reports',
      reports: [
        { title: 'Daily Sales Report', icon: '📅', color: 'emerald' },
        { title: 'Weekly Sales Report', icon: '📆', color: 'blue' },
        { title: 'Monthly Sales Report', icon: '📊', color: 'purple' },
        { title: 'Customer-wise Sales', icon: '👤', color: 'amber' },
        { title: 'Product-wise Sales', icon: '📦', color: 'orange' },
      ]
    },
    {
      group: 'Purchases',
      title: '🛒 Purchase Reports',
      reports: [
        { title: 'Purchase Report', icon: '🛒', color: 'blue' },
        { title: 'Supplier-wise Purchases', icon: '🚚', color: 'purple' },
        { title: 'Product-wise Purchases', icon: '📦', color: 'amber' },
      ]
    },
    {
      group: 'Inventory',
      title: '📋 Inventory Reports',
      reports: [
        { title: 'Current Stock Report', icon: '📦', color: 'emerald' },
        { title: 'Stock Movement Report', icon: '🔄', color: 'blue' },
        { title: 'Low Stock Report', icon: '⚠️', color: 'red' },
        { title: 'Expiry Report', icon: '📅', color: 'amber' },
      ]
    },
    {
      group: 'Customers',
      title: '👥 Customer Reports',
      reports: [
        { title: 'Customer Purchase Report', icon: '🧾', color: 'blue' },
        { title: 'Customer Payment Report', icon: '💰', color: 'emerald' },
        { title: 'Outstanding Report', icon: '⏰', color: 'amber' },
        { title: 'Overdue Report', icon: '⚠️', color: 'red' },
      ]
    },
    {
      group: 'Financial',
      title: '💰 Financial Reports',
      reports: [
        { title: 'Payment Collection Report', icon: '💵', color: 'emerald' },
        { title: 'Expense Report', icon: '💸', color: 'purple' },
        { title: 'Sales vs Purchases', icon: '📈', color: 'blue' },
        { title: 'Profit & Loss', icon: '📊', color: 'emerald' },
      ]
    },
  ];

  // Tabular data for preview
  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) || c.mobile.includes(search)
  );

  const totalCount = filteredCustomers.length;
  const totalPages = Math.max(Math.ceil(totalCount / rowsPerPage), 1);
  const startEntry = totalCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endEntry = Math.min(page * rowsPerPage, totalCount);
  const paginatedCustomers = filteredCustomers.slice((page - 1) * rowsPerPage, page * rowsPerPage);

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
    padding: '6px 14px', borderRadius: 20, border: '1.5px solid',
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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Reports & Analytics</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Business insights, audit reports, and financial summaries</p>
        </div>
        <button className="btn btn-primary" id="export-all-btn" style={{ flexShrink: 0 }}>
          Export All (CSV/PDF)
        </button>
      </div>

      {/* KPI Banner with Rich Emerald Gradient */}
      <div style={{
        background: 'linear-gradient(135deg, #065f46 0%, #047857 50%, #064e3b 100%)',
        borderRadius: 14, padding: '22px 26px', color: 'white', marginBottom: 20,
        boxShadow: '0 8px 24px rgba(4, 120, 87, 0.25)', border: '1px solid rgba(167, 243, 208, 0.2)'
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14, opacity: 0.85, letterSpacing: '0.3px' }}>
          Business Snapshot — September 2026
        </div>
        <div className="stat-grid-5">
          {[
            { label: 'Total Sales', value: formatCurrency(totalSales) },
            { label: 'Collected', value: formatCurrency(totalCollected) },
            { label: 'Outstanding', value: formatCurrency(totalOutstanding) },
            { label: 'Total Expenses', value: formatCurrency(totalExpenses) },
            { label: 'Net Profit (Est.)', value: formatCurrency(profit) },
          ].map(({ label, value }) => (
            <div key={label}>
              <div style={{ fontSize: 10.5, opacity: 0.75, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 19, fontWeight: 800 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Report Categories Chips */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Modules:</span>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {reportGroups.map(g => (
            <button key={g.group} style={chipStyle(reportGroup === g.group)} onClick={() => setReportGroup(g.group)}>
              {g.title}
            </button>
          ))}
        </div>
      </div>

      {/* Report Tiles for Selected Module */}
      <div style={{ marginBottom: 24 }}>
        {reportGroups.filter(g => g.group === reportGroup).map(group => (
          <div key={group.title} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {group.reports.map(r => (
              <ReportCard key={r.title} title={r.title} icon={r.icon} color={r.color} onClick={() => setActiveReport(r.title)} />
            ))}
          </div>
        ))}
      </div>

      {/* Generated Report Data Preview Table with Full Pagination */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-primary)' }}>
              📋 {activeReport || 'Selected Report Preview'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Period: {dateFrom} to {dateTo} &middot; {totalCount} records
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', fontSize: 12, outline: 'none' }}
              placeholder="Filter records..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
            <button className="btn btn-sm btn-emerald-outline">Export CSV</button>
            <button className="btn btn-sm btn-secondary">Print</button>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Customer / Party', 'Village / Location', 'Total Purchases', 'Total Paid', 'Outstanding', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedCustomers.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No report records found</td></tr>
              ) : paginatedCustomers.map((c, idx) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.customer_id} &middot; {c.mobile}</div>
                  </td>
                  <td style={{ padding: '11px 14px', fontSize: 13 }}>{c.village}, {c.district}</td>
                  <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(c.total_purchases)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(c.total_paid)}</td>
                  <td style={{ padding: '11px 14px', color: c.outstanding > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 700, fontSize: 13 }}>
                    {formatCurrency(c.outstanding)}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    {c.status === 'active'
                      ? <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>Active</span>
                      : <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#F3F4F6', color: '#4B5563', fontSize: 11, fontWeight: 700 }}>Inactive</span>}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>Ledger</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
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

export default Reports;
