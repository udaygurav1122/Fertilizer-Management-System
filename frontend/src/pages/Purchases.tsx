import React, { useState } from 'react';
import { mockSuppliers, mockProducts, mockPurchases, formatCurrency, formatDate } from '../data/mockData';

const NewPurchaseModal = ({ onClose }: { onClose: () => void }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
      <div className="modal-header">
        <h3>New Purchase Entry</h3>
        <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
      </div>
      <div className="modal-body">
        <div className="form-row">
          <div className="form-group"><label className="form-label">Purchase Number</label><input className="form-input" defaultValue="PUR-0089" readOnly style={{ background: 'var(--gray-50)' }} /></div>
          <div className="form-group"><label className="form-label">Purchase Date</label><input className="form-input" type="date" defaultValue={new Date().toISOString().split('T')[0]} /></div>
        </div>
        <div className="form-group">
          <label className="form-label">Supplier *</label>
          <select className="form-select">
            <option value="">Select Supplier...</option>
            {mockSuppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>Purchase Items</div>
        <div style={{ background: 'var(--gray-50)', borderRadius: 10, padding: 14, border: '1px solid var(--border)', marginBottom: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 80px 100px 80px 80px 70px', gap: 8, marginBottom: 8, alignItems: 'end' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Product</label>
              <select className="form-select"><option>Select Product...</option>{mockProducts.map(p => <option key={p.id}>{p.name}</option>)}</select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Quantity</label><input className="form-input" type="number" defaultValue={1} /></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Purchase Price</label><input className="form-input" type="number" defaultValue={0} /></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Discount %</label><input className="form-input" type="number" defaultValue={0} /></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">GST %</label><select className="form-select" defaultValue="5%"><option>0%</option><option>5%</option><option>12%</option></select></div>
            <div className="form-group" style={{ marginBottom: 0 }}><label className="form-label">Batch No</label><input className="form-input" placeholder="B2024-01" /></div>
          </div>
          <button className="btn btn-sm btn-emerald-outline">+ Add Item</button>
        </div>
        <div style={{ background: 'var(--emerald-50)', borderRadius: 10, padding: 14, border: '1px solid var(--emerald-200)', marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16, color: 'var(--emerald-700)' }}>
            <span>Total Amount</span><span>Rs. 0</span>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Paid Amount (Rs.)</label><input className="form-input" type="number" placeholder="0" /></div>
          <div className="form-group"><label className="form-label">Payment Method</label><select className="form-select"><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Cheque</option></select></div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={onClose}>Save Purchase</button>
      </div>
    </div>
  </div>
);

const ROWS_OPTIONS = [5, 10, 25, 50];

const Purchases: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showNew, setShowNew] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const statuses = ['All', 'Paid', 'Partial', 'Pending'];

  const filtered = mockPurchases.filter(p => {
    const matchStatus = filterStatus === 'All' || p.status.toLowerCase() === filterStatus.toLowerCase();
    const matchSearch = p.purchase_number.toLowerCase().includes(search.toLowerCase()) ||
      p.supplier.name.toLowerCase().includes(search.toLowerCase()) ||
      p.product.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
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

  const statusBadge = (st: string) => {
    switch (st.toLowerCase()) {
      case 'paid':
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>Paid</span>;
      case 'partial':
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEF3C7', color: '#92400E', fontSize: 11, fontWeight: 700 }}>Partial</span>;
      default:
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#991B1B', fontSize: 11, fontWeight: 700 }}>Pending</span>;
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Purchases</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Record and track purchases from suppliers &middot; {totalCount} records</p>
        </div>
        <button className="btn btn-primary" id="new-purchase-btn" style={{ flexShrink: 0 }} onClick={() => setShowNew(true)}>
          + New Purchase
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: 20 }}>
        {[
          { label: 'Total Purchases', value: formatCurrency(mockPurchases.reduce((a, p) => a + p.total_amount, 0)), icon: 'cart', color: 'emerald' },
          { label: 'Total Paid', value: formatCurrency(mockPurchases.reduce((a, p) => a + p.paid_amount, 0)), icon: 'ok', color: 'blue' },
          { label: 'Outstanding', value: formatCurrency(mockPurchases.reduce((a, p) => a + p.outstanding, 0)), icon: 'time', color: 'amber' },
          { label: 'This Month', value: formatCurrency(1200000), icon: 'cal', color: 'purple' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search by purchase number, supplier, product..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="purchase-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {statuses.map(st => (
            <button key={st} style={chipStyle(filterStatus === st)} onClick={() => { setFilterStatus(st); setPage(1); }}>{st}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Purchase No', 'Supplier', 'Date', 'Product / Qty', 'Total Amount', 'Paid', 'Outstanding', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No purchases found</td></tr>
              ) : paginated.map((p, idx) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--emerald-700)', fontSize: 13 }}>{p.purchase_number}</span>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{p.supplier.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{p.supplier.contact_person}</div>
                  </td>
                  <td style={{ padding: '11px 14px', fontSize: 13 }}>{formatDate(p.purchase_date)}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{p.product}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Qty: {p.qty}</div>
                  </td>
                  <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(p.total_amount)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(p.paid_amount)}</td>
                  <td style={{ padding: '11px 14px', color: p.outstanding > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>
                    {p.outstanding > 0 ? formatCurrency(p.outstanding) : '-'}
                  </td>
                  <td style={{ padding: '11px 14px' }}>{statusBadge(p.status)}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>View</button>
                      <button className="btn btn-sm btn-ghost" style={{ padding: '5px 9px', borderRadius: 8 }}>Pay</button>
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

      {showNew && <NewPurchaseModal onClose={() => setShowNew(false)} />}
    </div>
  );
};

export default Purchases;
