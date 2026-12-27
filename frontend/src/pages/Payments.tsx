import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';

const RecordPaymentModal = ({
  customers,
  sales,
  onClose,
  onSaved,
}: {
  customers: any[];
  sales: any[];
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [customerId, setCustomerId] = useState('');
  const [invoiceId, setInvoiceId] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!customerId) {
      toast.error('Please select a customer');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      toast.error('Please enter a valid payment amount');
      return;
    }
    setSaving(true);
    try {
      await api.createPayment({
        customer_id: Number(customerId),
        invoice_id: invoiceId ? Number(invoiceId) : null,
        payment_date: paymentDate,
        amount: Number(amount),
        payment_method: paymentMethod,
        transaction_ref: transactionRef.trim(),
        notes: notes.trim(),
      });
      toast.success('Payment saved to database');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save payment');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-md" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Record Payment</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-group"><label className="form-label">Customer *</label>
            <select className="form-select" value={customerId} onChange={e => setCustomerId(e.target.value)}>
              <option value="">Select Customer...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} — Outstanding: {formatCurrency(c.outstanding)}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Related Invoice (Optional)</label>
            <select className="form-select" value={invoiceId} onChange={e => setInvoiceId(e.target.value)}>
              <option value="">Select Invoice...</option>
              {sales.filter(s => s.payment_status !== 'paid').map(s => (
                <option key={s.id} value={s.id}>{s.invoice_number} — {formatCurrency(s.total_amount)}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Payment Date *</label><input className="form-input" type="date" value={paymentDate} onChange={e => setPaymentDate(e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Amount (Rs.) *</label><input className="form-input" type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Payment Method *</label>
              <select className="form-select" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Card</option><option>Cheque</option></select>
            </div>
            <div className="form-group"><label className="form-label">Transaction Reference</label><input className="form-input" value={transactionRef} onChange={e => setTransactionRef(e.target.value)} placeholder="UPI ID / Cheque No / NEFT Ref" /></div>
          </div>
          <div className="form-group"><label className="form-label">Notes</label><textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes about this payment" rows={2} /></div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Payment'}</button>
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Payments: React.FC = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [sales, setSales] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterMethod, setFilterMethod] = useState('All');
  const [showNew, setShowNew] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadData = useCallback(async () => {
    try {
      const [payList, custList, saleList] = await Promise.all([
        api.getPayments(),
        api.getCustomers(),
        api.getSales(),
      ]);
      setPayments(payList);
      setCustomers(custList);
      setSales(saleList);
    } catch (err) {
      console.error('Failed to load payments:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const methods = ['All', 'Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Card'];
  const filtered = payments.filter(p => {
    const custName = p.customer_name || p.customer?.name || '';
    return (
      (filterMethod === 'All' || p.payment_method === filterMethod) &&
      ((p.payment_id || '').toLowerCase().includes(search.toLowerCase()) || custName.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const totalCollected = payments.reduce((a, p) => a + Number(p.amount || 0), 0);
  const methodBreakdown = methods.slice(1).map(m => ({
    method: m,
    total: payments.filter(p => p.payment_method === m).reduce((a, p) => a + Number(p.amount || 0), 0),
    count: payments.filter(p => p.payment_method === m).length,
  }));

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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Payments</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Track all payment collections &middot; {totalCount} records</p>
        </div>
        <button className="btn btn-primary" id="record-payment-btn" style={{ flexShrink: 0 }} onClick={() => setShowNew(true)}>
          + Record Payment
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Collected', value: formatCurrency(totalCollected), icon: 'ok', color: 'emerald' },
          { label: 'Today Collected', value: formatCurrency(10000), icon: 'cal', color: 'blue' },
          { label: 'Cash Payments', value: formatCurrency(methodBreakdown.find(m => m.method === 'Cash')?.total || 0), icon: 'cart', color: 'amber' },
          { label: 'UPI Payments', value: formatCurrency(methodBreakdown.find(m => m.method === 'UPI')?.total || 0), icon: 'time', color: 'purple' },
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
            placeholder="Search payments by ID, customer name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="payment-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {methods.map(m => (
            <button key={m} style={chipStyle(filterMethod === m)} onClick={() => { setFilterMethod(m); setPage(1); }}>{m}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Payment ID', 'Customer', 'Date', 'Amount', 'Payment Method', 'Transaction Ref', 'Notes', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No payments found</td></tr>
              ) : paginated.map((p, idx) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <span style={{ fontWeight: 700, color: 'var(--emerald-700)', fontSize: 13 }}>{p.payment_id}</span>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className={`avatar avatar-sm ${getAvatarColor(p.customer_id || p.id)}`}>{getInitials(p.customer_name || p.customer?.name || 'C')}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{p.customer_name || p.customer?.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{p.invoice_number || ''}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px', fontSize: 13 }}>{formatDate(p.payment_date)}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <strong style={{ color: 'var(--emerald-600)', fontSize: 14 }}>{formatCurrency(p.amount)}</strong>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <span className={`badge ${p.payment_method === 'Cash' ? 'badge-success' : p.payment_method === 'UPI' ? 'badge-info' : p.payment_method === 'Bank Transfer' ? 'badge-purple' : 'badge-warning'}`}>
                      {p.payment_method}
                    </span>
                  </td>
                  <td style={{ padding: '11px 14px', fontSize: 12, fontFamily: 'monospace', color: 'var(--text-secondary)' }}>{p.transaction_ref || '—'}</td>
                  <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>{p.notes || '—'}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>Receipt</button>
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

      {showNew && <RecordPaymentModal customers={customers} sales={sales} onClose={() => setShowNew(false)} onSaved={loadData} />}
    </div>
  );
};

export default Payments;
