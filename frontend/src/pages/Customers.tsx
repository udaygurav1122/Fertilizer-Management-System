import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Pencil } from 'lucide-react';
import { formatCurrency, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';
import type { Customer } from '../types';

const CustomerDetailModal = ({ customer, onClose }: { customer: Customer; onClose: () => void }) => {
  const [tab, setTab] = useState('overview');
  const tabs = ['overview', 'purchases', 'payments', 'transactions', 'receivables'];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className={`avatar avatar-lg ${getAvatarColor(customer.id)}`}>{getInitials(customer.name)}</div>
            <div>
              <h3>{customer.name}</h3>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{customer.customer_id} &middot; {customer.customer_type} &middot; {customer.village}, {customer.district}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          {/* Financial Summary */}
          <div className="grid-4" style={{ marginBottom: 20 }}>
            {[
              { l: 'Total Purchases', v: formatCurrency(customer.total_purchases), c: 'var(--text-primary)' },
              { l: 'Total Paid', v: formatCurrency(customer.total_paid), c: 'var(--emerald-600)' },
              { l: 'Outstanding', v: formatCurrency(customer.outstanding), c: 'var(--amber-500)' },
              { l: 'Overdue', v: formatCurrency(customer.overdue), c: 'var(--red-500)' },
            ].map(({ l, v, c }) => (
              <div key={l} style={{ background: 'var(--gray-50)', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{l}</div>
                <div style={{ fontSize: 18, fontWeight: 800, color: c }}>{v}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            {tabs.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                style={{
                  padding: '6px 14px', borderRadius: 8, border: '1px solid',
                  borderColor: tab === t ? 'var(--emerald-600)' : 'var(--border)',
                  background: tab === t ? 'var(--emerald-50)' : 'var(--white)',
                  color: tab === t ? 'var(--emerald-700)' : 'var(--text-secondary)',
                  fontWeight: 600, fontSize: 13, textTransform: 'capitalize', cursor: 'pointer'
                }}>
                {t}
              </button>
            ))}
          </div>

          {tab === 'overview' && (
            <div className="form-row">
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Contact Information</div>
                {[
                  ['Mobile', customer.mobile],
                  ['Email', customer.email],
                  ['Address', customer.address],
                  ['Village', customer.village],
                  ['Taluk', customer.taluk],
                  ['District', customer.district],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', gap: 8, marginBottom: 10, fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)', minWidth: 70 }}>{l}:</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12, fontSize: 13 }}>Account Details</div>
                {[
                  ['Customer Type', customer.customer_type],
                  ['Credit Limit', formatCurrency(customer.credit_limit)],
                  ['Status', customer.status],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: 'flex', gap: 8, marginBottom: 10, fontSize: 13 }}>
                    <span style={{ color: 'var(--text-secondary)', minWidth: 100 }}>{l}:</span>
                    <strong>{v}</strong>
                  </div>
                ))}
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4 }}>Credit Utilization</div>
                  <div className="progress-bar" style={{ height: 6, borderRadius: 3, background: 'var(--gray-200)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: 'var(--amber-500)', width: `${Math.min(100, (customer.outstanding / customer.credit_limit) * 100)}%` }}></div>
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {formatCurrency(customer.outstanding)} of {formatCurrency(customer.credit_limit)} used
                  </div>
                </div>
              </div>
            </div>
          )}
          {tab !== 'overview' && (
            <div className="empty-state" style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
              <h3 style={{ fontSize: 16, margin: 0 }}>No records yet</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>This section will show {tab} data once transactions are recorded.</p>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
          <button className="btn btn-emerald-outline">Send Reminder</button>
          <button className="btn btn-primary">Record Payment</button>
        </div>
      </div>
    </div>
  );
};

const CustomerModal = ({
  customer,
  onClose,
  onSaved,
}: {
  customer?: Customer;
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [name, setName] = useState(customer?.name || '');
  const [mobile, setMobile] = useState(customer?.mobile || '');
  const [email, setEmail] = useState(customer?.email || '');
  const [customerType, setCustomerType] = useState(customer?.customer_type || 'Regular');
  const [address, setAddress] = useState(customer?.address || '');
  const [village, setVillage] = useState(customer?.village || '');
  const [taluk, setTaluk] = useState(customer?.taluk || '');
  const [district, setDistrict] = useState(customer?.district || '');
  const [creditLimit, setCreditLimit] = useState(String(customer?.credit_limit ?? ''));
  const [status, setStatus] = useState<'active' | 'inactive'>(customer?.status || 'active');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Customer Name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        customer_type: customerType,
        address: address.trim(),
        village: village.trim(),
        taluk: taluk.trim(),
        district: district.trim(),
        credit_limit: Number(creditLimit || 0),
        status,
      };
      if (customer?.id) {
        await api.updateCustomer(customer.id, payload);
        toast.success('Customer updated successfully');
      } else {
        await api.createCustomer(payload);
        toast.success('Customer saved to database');
      }
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save customer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{customer ? `Edit Customer (${customer.customer_id})` : 'Add New Customer'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">Customer Name *</label><input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" /></div>
            <div className="form-group"><label className="form-label">Mobile Number *</label><input className="form-input" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="10-digit mobile" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" /></div>
            <div className="form-group"><label className="form-label">Customer Type</label>
              <select className="form-select" value={customerType} onChange={e => setCustomerType(e.target.value)}><option>Regular</option><option>Premium</option><option>Wholesale</option></select>
            </div>
          </div>
          <div className="form-group"><label className="form-label">Address</label><input className="form-input" value={address} onChange={e => setAddress(e.target.value)} placeholder="Full address" /></div>
          <div className="form-row-3">
            <div className="form-group"><label className="form-label">Village</label><input className="form-input" value={village} onChange={e => setVillage(e.target.value)} placeholder="Village" /></div>
            <div className="form-group"><label className="form-label">Taluk</label><input className="form-input" value={taluk} onChange={e => setTaluk(e.target.value)} placeholder="Taluk" /></div>
            <div className="form-group"><label className="form-label">District</label><input className="form-input" value={district} onChange={e => setDistrict(e.target.value)} placeholder="District" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Credit Limit (Rs.)</label><input className="form-input" type="number" value={creditLimit} onChange={e => setCreditLimit(e.target.value)} placeholder="0" /></div>
            <div className="form-group"><label className="form-label">Status</label>
              <select className="form-select" value={status} onChange={e => setStatus(e.target.value as 'active' | 'inactive')}><option value="active">Active</option><option value="inactive">Inactive</option></select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : customer ? 'Update Customer' : 'Save Customer'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>();
  const [editCustomer, setEditCustomer] = useState<Customer | undefined>();
  const [showAdd, setShowAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadCustomers = useCallback(async () => {
    try {
      const list = await api.getCustomers();
      setCustomers(list);
    } catch (err) {
      console.error('Failed to load customers:', err);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const types = ['All', 'Regular', 'Premium', 'Wholesale'];
  const filtered = customers.filter(c =>
    (filterType === 'All' || c.customer_type === filterType) &&
    (c.name.toLowerCase().includes(search.toLowerCase()) || c.mobile.includes(search) || c.customer_id.toLowerCase().includes(search.toLowerCase()))
  );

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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Customers</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage customer information and financials &middot; {totalCount} customers</p>
        </div>
        <button className="btn btn-primary" id="add-customer-btn" style={{ flexShrink: 0 }} onClick={() => { setEditCustomer(undefined); setShowAdd(true); }}>
          + Add Customer
        </button>
      </div>

      {/* Stat Grid */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Customers', value: customers.length, icon: 'box', color: 'emerald' },
          { label: 'Active', value: customers.filter(c => c.status === 'active').length, icon: 'ok', color: 'blue' },
          { label: 'With Outstanding', value: customers.filter(c => c.outstanding > 0).length, icon: 'time', color: 'amber' },
          { label: 'Overdue', value: customers.filter(c => c.overdue > 0).length, icon: 'warn', color: 'red' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Search & Filter */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search by name, mobile, customer ID..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="customer-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {types.map(t => (
            <button key={t} style={chipStyle(filterType === t)} onClick={() => { setFilterType(t); setPage(1); }}>{t}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Customer', 'Contact', 'Location', 'Type', 'Total Purchases', 'Total Paid', 'Outstanding', 'Overdue', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={11} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No customers found</td></tr>
              ) : paginated.map((c, idx) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className={`avatar ${getAvatarColor(c.id)}`}>{getInitials(c.name)}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.customer_id}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 13 }}>{c.mobile}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.email}</div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 12 }}>{c.village}, {c.district}</div>
                  </td>
                  <td style={{ padding: '11px 14px' }}><span className="badge badge-info">{c.customer_type}</span></td>
                  <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(c.total_purchases)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(c.total_paid)}</td>
                  <td style={{ padding: '11px 14px', color: c.outstanding > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>
                    {formatCurrency(c.outstanding)}
                  </td>
                  <td style={{ padding: '11px 14px', color: c.overdue > 0 ? 'var(--red-500)' : 'var(--text-secondary)', fontWeight: c.overdue > 0 ? 700 : 400, fontSize: 13 }}>
                    {c.overdue > 0 ? formatCurrency(c.overdue) : '-'}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    {c.status === 'active'
                      ? <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>Active</span>
                      : <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#F3F4F6', color: '#4B5563', fontSize: 11, fontWeight: 700 }}>Inactive</span>}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }} onClick={() => setSelectedCustomer(c)}>View</button>
                      <button
                        className="btn btn-sm btn-ghost"
                        style={{ padding: '5px 8px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        title="Edit Customer"
                        aria-label="Edit Customer"
                        onClick={() => { setEditCustomer(c); setShowAdd(true); }}
                      >
                        <Pencil size={15} />
                      </button>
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

      {selectedCustomer && <CustomerDetailModal customer={selectedCustomer} onClose={() => setSelectedCustomer(undefined)} />}
      {showAdd && (
        <CustomerModal
          customer={editCustomer}
          onClose={() => { setShowAdd(false); setEditCustomer(undefined); }}
          onSaved={loadCustomers}
        />
      )}
    </div>
  );
};

export default Customers;
