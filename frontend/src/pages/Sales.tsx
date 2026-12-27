import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';
import type { Sale } from '../types';
import { useShop } from '../context/ShopContext';

const NewSaleModal = ({
  customers,
  products,
  onClose,
  onSaved,
}: {
  customers: any[];
  products: any[];
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [customerId, setCustomerId] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [paidAmount, setPaidAmount] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [items, setItems] = useState([{ product_id: '', qty: 1, rate: 0, discount: 0, gst: 5 }]);
  const [saving, setSaving] = useState(false);

  const addItem = () => setItems(prev => [...prev, { product_id: '', qty: 1, rate: 0, discount: 0, gst: 5 }]);
  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const updateItem = (idx: number, patch: Record<string, any>) => {
    setItems(prev => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const grandTotal = items.reduce((a, it) => {
    const subtotal = it.qty * it.rate * (1 - it.discount / 100);
    return a + subtotal * (1 + it.gst / 100);
  }, 0);

  const handleSave = async () => {
    if (!customerId) {
      toast.error('Please select a customer');
      return;
    }
    const validItems = items.filter(it => it.product_id);
    if (validItems.length === 0) {
      toast.error('Please select at least one product');
      return;
    }
    setSaving(true);
    try {
      await api.createSale({
        customer_id: Number(customerId),
        invoice_date: invoiceDate,
        total_amount: Number(grandTotal.toFixed(2)),
        paid_amount: Number(paidAmount || 0),
        payment_method: paymentMethod,
        items: validItems.map(it => ({
          product_id: Number(it.product_id),
          quantity: Number(it.qty),
          rate: Number(it.rate),
          discount: Number(it.discount),
          gst: Number(it.gst),
        })),
      });
      toast.success('Invoice saved to database');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save invoice');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>New Sale / Invoice</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Invoice Number</label>
              <input className="form-input" value="Auto-generated" readOnly style={{ background: 'var(--gray-50)' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Invoice Date</label>
              <input className="form-input" type="date" value={invoiceDate} onChange={e => setInvoiceDate(e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Customer *</label>
            <select className="form-select" value={customerId} onChange={e => setCustomerId(e.target.value)}>
              <option value="">Select Customer...</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} — {c.mobile}</option>)}
            </select>
          </div>

          <div style={{ marginBottom: 14, fontWeight: 700, fontSize: 13 }}>Products / Items</div>
          <div style={{ background: 'var(--gray-50)', borderRadius: 10, padding: 14, border: '1px solid var(--border)' }}>
            {items.map((item, i) => (
              <div key={i} className="line-item-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {i === 0 && <label className="form-label">Product</label>}
                  <select
                    className="form-select"
                    value={item.product_id}
                    onChange={e => {
                      const prod = products.find(p => String(p.id) === e.target.value);
                      updateItem(i, {
                        product_id: e.target.value,
                        rate: prod ? Number(prod.selling_price || 0) : item.rate,
                        gst: prod ? Number(prod.gst_rate || 5) : item.gst,
                      });
                    }}
                  >
                    <option value="">Select Product...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.stock} available)</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {i === 0 && <label className="form-label">Qty</label>}
                  <input className="form-input" type="number" value={item.qty} min={1} onChange={e => updateItem(i, { qty: Number(e.target.value || 1) })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {i === 0 && <label className="form-label">Rate (Rs.)</label>}
                  <input className="form-input" type="number" value={item.rate} onChange={e => updateItem(i, { rate: Number(e.target.value || 0) })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {i === 0 && <label className="form-label">Disc %</label>}
                  <input className="form-input" type="number" value={item.discount} onChange={e => updateItem(i, { discount: Number(e.target.value || 0) })} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  {i === 0 && <label className="form-label">GST %</label>}
                  <select className="form-select" value={item.gst} onChange={e => updateItem(i, { gst: Number(e.target.value) })}>
                    <option value={0}>0%</option><option value={5}>5%</option><option value={12}>12%</option>
                  </select>
                </div>
                <button className="btn btn-ghost btn-icon" style={{ marginTop: i === 0 ? 22 : 0 }} onClick={() => removeItem(i)} disabled={items.length === 1}>x</button>
              </div>
            ))}
            <button className="btn btn-sm btn-emerald-outline" onClick={addItem}>+ Add Item</button>
          </div>

          <div style={{ marginTop: 16, background: 'linear-gradient(135deg, var(--emerald-50), var(--emerald-100))', borderRadius: 10, padding: 16, border: '1px solid var(--emerald-200)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span>Subtotal</span><strong>{formatCurrency(Math.round(grandTotal / 1.05))}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span>GST</span><strong>{formatCurrency(Math.round(grandTotal - grandTotal / 1.05))}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 800, color: 'var(--emerald-700)' }}>
              <span>Grand Total</span><span>{formatCurrency(Math.round(grandTotal))}</span>
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 16 }}>
            <div className="form-group">
              <label className="form-label">Paid Amount (Rs.)</label>
              <input className="form-input" type="number" value={paidAmount} onChange={e => setPaidAmount(e.target.value)} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select className="form-select" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Card</option><option>Cheque</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Generate Invoice'}</button>
        </div>
      </div>
    </div>
  );
};

const InvoiceModal = ({ sale, onClose }: { sale: Sale; onClose: () => void }) => {
  const { shop } = useShop();
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-md" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Invoice {sale.invoice_number}</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-sm btn-emerald-outline">Print</button>
            <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
          </div>
        </div>
        <div className="modal-body">
          <div style={{ background: 'linear-gradient(135deg, var(--emerald-700), var(--emerald-900))', borderRadius: 12, padding: '20px 24px', color: 'white', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>{shop.name}</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>{shop.address || shop.location}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{sale.invoice_number}</div>
                <div style={{ fontSize: 12, opacity: 0.85 }}>{formatDate(sale.invoice_date)}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, fontSize: 13 }}>
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>Bill To:</div>
              <div style={{ fontWeight: 600 }}>{sale.customer.name}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{sale.customer.mobile}</div>
              <div style={{ color: 'var(--text-secondary)' }}>{sale.customer.address}</div>
            </div>
          </div>

          <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--gray-50)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>#</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>Product</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>Qty</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>Rate</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>Disc</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>GST</th>
                  <th style={{ padding: '8px 10px', textAlign: 'left', fontSize: 11, fontWeight: 700 }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((item, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '8px 10px', fontSize: 12 }}>{i + 1}</td>
                    <td style={{ padding: '8px 10px', fontSize: 12, fontWeight: 600 }}>{item.product.name}</td>
                    <td style={{ padding: '8px 10px', fontSize: 12 }}>{item.quantity}</td>
                    <td style={{ padding: '8px 10px', fontSize: 12 }}>{formatCurrency(item.rate)}</td>
                    <td style={{ padding: '8px 10px', fontSize: 12 }}>{item.discount}%</td>
                    <td style={{ padding: '8px 10px', fontSize: 12 }}>{item.gst}%</td>
                    <td style={{ padding: '8px 10px', fontSize: 12, fontWeight: 700 }}>{formatCurrency(item.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 16, background: 'var(--gray-50)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
              <span>Total Amount</span><strong>{formatCurrency(sale.total_amount)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13, color: 'var(--emerald-600)' }}>
              <span>Paid Amount</span><strong>{formatCurrency(sale.paid_amount)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, fontWeight: 800, color: 'var(--amber-500)' }}>
              <span>Outstanding</span><span>{formatCurrency(sale.outstanding_amount)}</span>
            </div>
          </div>

          <div style={{ marginTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{
              display: 'inline-flex', padding: '4px 12px', borderRadius: 99,
              background: sale.payment_status === 'paid' ? '#DCFCE7' : sale.payment_status === 'partial' ? '#FEF3C7' : '#FEE2E2',
              color: sale.payment_status === 'paid' ? '#166534' : sale.payment_status === 'partial' ? '#92400E' : '#991B1B',
              fontSize: 12, fontWeight: 700
            }}>
              {sale.payment_status.toUpperCase()}
            </span>
            {sale.payment_method && <span className="badge badge-info">{sale.payment_method}</span>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          {sale.payment_status !== 'paid' && <button className="btn btn-primary">Record Payment</button>}
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Sales: React.FC = () => {
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [showNewSale, setShowNewSale] = useState(false);
  const [sales, setSales] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [viewInvoice, setViewInvoice] = useState<Sale | undefined>();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadData = useCallback(async () => {
    try {
      const [saleList, custList, prodList] = await Promise.all([
        api.getSales(),
        api.getCustomers(),
        api.getProducts(),
      ]);
      setSales(saleList);
      setCustomers(custList);
      setProducts(prodList);
    } catch (err) {
      console.error('Failed to load sales:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statuses = ['All', 'paid', 'partial', 'pending'];
  const filtered = sales.filter(s => {
    const custName = s.customer_name || s.customer?.name || '';
    return (
      (filterStatus === 'All' || s.payment_status === filterStatus) &&
      ((s.invoice_number || '').toLowerCase().includes(search.toLowerCase()) || custName.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const totalSales = sales.reduce((a, s) => a + Number(s.total_amount || 0), 0);
  const totalCollected = sales.reduce((a, s) => a + Number(s.paid_amount || 0), 0);
  const totalOutstanding = sales.reduce((a, s) => a + Number(s.outstanding_amount || 0), 0);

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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Sales & Billing</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage invoices and track sales &middot; {totalCount} invoices</p>
        </div>
        <button className="btn btn-primary" id="new-sale-btn" style={{ flexShrink: 0 }} onClick={() => setShowNewSale(true)}>
          + New Sale / Invoice
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Sales', value: formatCurrency(totalSales), icon: 'cart', color: 'emerald' },
          { label: 'Collected', value: formatCurrency(totalCollected), icon: 'ok', color: 'blue' },
          { label: 'Outstanding', value: formatCurrency(totalOutstanding), icon: 'time', color: 'amber' },
          { label: 'Pending Invoices', value: String(sales.filter(s => s.payment_status !== 'paid').length), icon: 'warn', color: 'red' },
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
            placeholder="Search invoice number, customer name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="sales-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {statuses.map(s => (
            <button
              key={s}
              style={chipStyle(filterStatus === s)}
              onClick={() => { setFilterStatus(s); setPage(1); }}>
              {s === 'All' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Invoice', 'Customer', 'Products', 'Total Amount', 'Paid', 'Outstanding', 'Payment Method', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No invoices found</td></tr>
              ) : paginated.map((sale, idx) => (
                <tr key={sale.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontWeight: 700, color: 'var(--emerald-700)', fontSize: 13 }}>{sale.invoice_number}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{formatDate(sale.invoice_date)}</div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div className={`avatar avatar-sm ${getAvatarColor(sale.customer_id || sale.id)}`}>{getInitials(sale.customer_name || sale.customer?.name || 'C')}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{sale.customer_name || sale.customer?.name}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{sale.items?.[0]?.product_name || sale.items?.[0]?.product?.name || '—'}</div>
                    {sale.items?.length > 1 && <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>+{sale.items.length - 1} more items</div>}
                  </td>
                  <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(sale.total_amount)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(sale.paid_amount)}</td>
                  <td style={{ padding: '11px 14px', color: sale.outstanding_amount > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>
                    {formatCurrency(sale.outstanding_amount)}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    {sale.payment_method ? <span className="badge badge-info">{sale.payment_method}</span> : '-'}
                  </td>
                  <td style={{ padding: '11px 14px' }}>{statusBadge(sale.payment_status)}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }} onClick={() => setViewInvoice(sale)}>View</button>
                      {sale.payment_status !== 'paid' && <button className="btn btn-sm btn-ghost" style={{ padding: '5px 9px', borderRadius: 8 }}>Pay</button>}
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

      {showNewSale && <NewSaleModal customers={customers} products={products} onClose={() => setShowNewSale(false)} onSaved={loadData} />}
      {viewInvoice && <InvoiceModal sale={viewInvoice} onClose={() => setViewInvoice(undefined)} />}
    </div>
  );
};

export default Sales;
