import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Pencil } from 'lucide-react';
import { formatCurrency } from '../data/mockData';
import { api } from '../services/api';
import type { Supplier } from '../types';

const SupplierModal = ({
  supplier,
  onClose,
  onSaved,
}: {
  supplier?: Supplier;
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [name, setName] = useState(supplier?.name || '');
  const [contactPerson, setContactPerson] = useState(supplier?.contact_person || '');
  const [mobile, setMobile] = useState(supplier?.mobile || '');
  const [email, setEmail] = useState(supplier?.email || '');
  const [address, setAddress] = useState(supplier?.address || '');
  const [gstNumber, setGstNumber] = useState(supplier?.gst_number || '');
  const [supplierType, setSupplierType] = useState(supplier?.supplier_type || 'Manufacturer');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error('Supplier Name is required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        contact_person: contactPerson.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        address: address.trim(),
        gst_number: gstNumber.trim(),
        supplier_type: supplierType,
      };
      if (supplier?.id) {
        await api.updateSupplier(supplier.id, payload);
        toast.success('Supplier updated successfully');
      } else {
        await api.createSupplier(payload);
        toast.success('Supplier saved to database');
      }
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save supplier');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-md" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{supplier ? 'Edit Supplier' : 'Add New Supplier'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <div className="form-group"><label className="form-label">Supplier Name *</label><input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="Company name" /></div>
            <div className="form-group"><label className="form-label">Contact Person</label><input className="form-input" value={contactPerson} onChange={e => setContactPerson(e.target.value)} placeholder="Full name" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">Mobile</label><input className="form-input" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="10-digit mobile" /></div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-input" value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" /></div>
          </div>
          <div className="form-group"><label className="form-label">Address</label><textarea className="form-textarea" value={address} onChange={e => setAddress(e.target.value)} placeholder="Full address" rows={2} /></div>
          <div className="form-row">
            <div className="form-group"><label className="form-label">GST Number</label><input className="form-input" value={gstNumber} onChange={e => setGstNumber(e.target.value)} placeholder="GSTIN" /></div>
            <div className="form-group"><label className="form-label">Supplier Type</label>
              <select className="form-select" value={supplierType} onChange={e => setSupplierType(e.target.value)}><option>Manufacturer</option><option>Distributor</option><option>Wholesaler</option></select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : supplier ? 'Update Supplier' : 'Save Supplier'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];
const supplierColors = ['avatar-emerald', 'avatar-blue', 'avatar-amber', 'avatar-purple'];

const Suppliers: React.FC = () => {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');
  const [filterType, setFilterType] = useState('All');
  const [editSupplier, setEditSupplier] = useState<Supplier | undefined>();
  const [showAdd, setShowAdd] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadSuppliers = useCallback(async () => {
    try {
      const list = await api.getSuppliers();
      setSuppliers(list);
    } catch (err) {
      console.error('Failed to load suppliers:', err);
    }
  }, []);

  useEffect(() => {
    loadSuppliers();
  }, [loadSuppliers]);

  const types = ['All', 'Manufacturer', 'Distributor', 'Wholesaler'];
  const totalPurchases = suppliers.reduce((a, s) => a + s.total_purchases, 0);
  const totalOutstanding = suppliers.reduce((a, s) => a + s.outstanding, 0);

  const filtered = suppliers.filter(s =>
    (filterStatus === 'All' || s.status === filterStatus.toLowerCase()) &&
    (filterType === 'All' || s.supplier_type === filterType) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.contact_person.toLowerCase().includes(search.toLowerCase()))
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

  const th: React.CSSProperties = { padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'var(--gray-50)', borderBottom: '2px solid var(--border)', whiteSpace: 'nowrap' };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Suppliers</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Manage your fertilizer suppliers &middot; {totalCount} suppliers</p>
        </div>
        <button className="btn btn-primary" id="add-supplier-btn" style={{ flexShrink: 0 }} onClick={() => { setEditSupplier(undefined); setShowAdd(true); }}>+ Add Supplier</button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Suppliers', value: suppliers.length, icon: 'truck', color: 'emerald' },
          { label: 'Active Suppliers', value: suppliers.filter(s => s.status === 'active').length, icon: 'ok', color: 'blue' },
          { label: 'Total Purchases', value: formatCurrency(totalPurchases), icon: 'cart', color: 'purple' },
          { label: 'Outstanding to Pay', value: formatCurrency(totalOutstanding), icon: 'time', color: 'amber' },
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
          <input style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }} placeholder="Search suppliers..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} id="supplier-search" />
        </div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }} style={{ padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, minWidth: 140, cursor: 'pointer' }}>
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {types.map(t => <button key={t} style={chipStyle(filterType === t)} onClick={() => { setFilterType(t); setPage(1); }}>{t}</button>)}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Supplier', 'Contact', 'Type', 'GST Number', 'Total Purchases', 'Total Paid', 'Outstanding', 'Status', 'Actions'].map(col => <th key={col} style={th}>{col}</th>)}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No suppliers found</td></tr>
              ) : paginated.map((s, idx) => (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                  <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className={`avatar ${supplierColors[idx % supplierColors.length]}`}>{s.name[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{s.address.split(',')[0]}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ fontSize: 13 }}>{s.contact_person}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{s.mobile}</div>
                  </td>
                  <td style={{ padding: '11px 14px' }}><span className="badge badge-purple">{s.supplier_type}</span></td>
                  <td style={{ padding: '11px 14px', fontSize: 12, fontFamily: 'monospace' }}>{s.gst_number}</td>
                  <td style={{ padding: '11px 14px', fontWeight: 700, fontSize: 13 }}>{formatCurrency(s.total_purchases)}</td>
                  <td style={{ padding: '11px 14px', color: 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>{formatCurrency(s.total_paid)}</td>
                  <td style={{ padding: '11px 14px', color: s.outstanding > 0 ? 'var(--amber-500)' : 'var(--emerald-600)', fontWeight: 600, fontSize: 13 }}>
                    {s.outstanding > 0 ? formatCurrency(s.outstanding) : '-'}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    {s.status === 'active'
                      ? <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>Active</span>
                      : <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#991B1B', fontSize: 11, fontWeight: 700 }}>Inactive</span>}
                  </td>
                  <td style={{ padding: '11px 14px' }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }}>View</button>
                      <button
                        className="btn btn-sm btn-ghost"
                        style={{ padding: '5px 8px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                        title="Edit Supplier"
                        aria-label="Edit Supplier"
                        onClick={() => { setEditSupplier(s); setShowAdd(true); }}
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
      {showAdd && (
        <SupplierModal
          supplier={editSupplier}
          onClose={() => { setShowAdd(false); setEditSupplier(undefined); }}
          onSaved={loadSuppliers}
        />
      )}
    </div>
  );
};

export default Suppliers;
