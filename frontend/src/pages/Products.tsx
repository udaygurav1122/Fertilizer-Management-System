import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Pencil } from 'lucide-react';
import { formatCurrency, formatDate } from '../data/mockData';
import { api } from '../services/api';
import type { Product } from '../types';

const ProductModal = ({
  product,
  onClose,
  onSaved,
}: {
  product?: Product;
  onClose: () => void;
  onSaved: () => void;
}) => {
  const [name, setName] = useState(product?.name || '');
  const [code, setCode] = useState(product?.code || '');
  const [category, setCategory] = useState(product?.category || 'Nitrogenous');
  const [fertilizerType, setFertilizerType] = useState(product?.fertilizer_type || 'DAP');
  const [brand, setBrand] = useState(product?.brand || '');
  const [unit, setUnit] = useState(product?.unit || 'Bag (50kg)');
  const [purchasePrice, setPurchasePrice] = useState(String(product?.purchase_price ?? ''));
  const [sellingPrice, setSellingPrice] = useState(String(product?.selling_price ?? ''));
  const [gstRate, setGstRate] = useState(String(product?.gst_rate ?? '5'));
  const [batchNumber, setBatchNumber] = useState(product?.batch_number || '');
  const [mfgDate, setMfgDate] = useState(product?.mfg_date || '');
  const [expDate, setExpDate] = useState(product?.exp_date || '');
  const [minStockLevel, setMinStockLevel] = useState(String(product?.min_stock_level ?? '10'));
  const [stock, setStock] = useState(String(product?.stock ?? '0'));
  const [status, setStatus] = useState<'active' | 'inactive'>(product?.status || 'active');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim() || !code.trim()) {
      toast.error('Product Name and Code are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        code: code.trim(),
        category,
        fertilizer_type: fertilizerType,
        brand: brand.trim(),
        unit,
        purchase_price: Number(purchasePrice || 0),
        selling_price: Number(sellingPrice || 0),
        gst_rate: Number(gstRate || 0),
        batch_number: batchNumber.trim(),
        mfg_date: mfgDate || null,
        exp_date: expDate || null,
        min_stock_level: Number(minStockLevel || 0),
        stock: Number(stock || 0),
        status,
      };
      if (product?.id) {
        await api.updateProduct(product.id, payload);
        toast.success('Product updated');
      } else {
        await api.createProduct(payload);
        toast.success('Product saved to database');
      }
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{product ? 'Edit Product' : 'Add New Product'}</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input className="form-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. DAP 50kg" />
            </div>
            <div className="form-group">
              <label className="form-label">Product Code / SKU *</label>
              <input className="form-input" value={code} onChange={e => setCode(e.target.value)} placeholder="e.g. DAP-50" />
            </div>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                <option>Nitrogenous</option><option>Phosphatic</option><option>Potassic</option>
                <option>Complex</option><option>Micronutrient</option><option>Organic</option><option>Bio</option>
              </select>
            </div>
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Fertilizer Type</label>
              <select className="form-select" value={fertilizerType} onChange={e => setFertilizerType(e.target.value)}>
                <option>DAP</option><option>Urea</option><option>MOP</option><option>NPK</option>
                <option>SSP</option><option>TSP</option><option>Zinc Sulphate</option><option>Organic</option><option>Bio</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Brand</label>
              <input className="form-input" value={brand} onChange={e => setBrand(e.target.value)} placeholder="e.g. IFFCO" />
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <select className="form-select" value={unit} onChange={e => setUnit(e.target.value)}>
                <option>Bag (50kg)</option><option>Bag (45kg)</option><option>Bag (40kg)</option>
                <option>Bag (25kg)</option><option>Packet (200g)</option><option>Kg</option><option>Litre</option>
              </select>
            </div>
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Purchase Price (Rs.)</label>
              <input className="form-input" type="number" value={purchasePrice} onChange={e => setPurchasePrice(e.target.value)} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Selling Price (Rs.)</label>
              <input className="form-input" type="number" value={sellingPrice} onChange={e => setSellingPrice(e.target.value)} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">GST Rate (%)</label>
              <select className="form-select" value={gstRate} onChange={e => setGstRate(e.target.value)}>
                <option value="0">0%</option><option value="5">5%</option>
                <option value="12">12%</option><option value="18">18%</option><option value="28">28%</option>
              </select>
            </div>
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Batch Number</label>
              <input className="form-input" value={batchNumber} onChange={e => setBatchNumber(e.target.value)} placeholder="e.g. B2024-01" />
            </div>
            <div className="form-group">
              <label className="form-label">Manufacturing Date</label>
              <input className="form-input" type="date" value={mfgDate} onChange={e => setMfgDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Expiry Date</label>
              <input className="form-input" type="date" value={expDate} onChange={e => setExpDate(e.target.value)} />
            </div>
          </div>
          <div className="form-row-3">
            <div className="form-group">
              <label className="form-label">Opening Stock</label>
              <input className="form-input" type="number" value={stock} onChange={e => setStock(e.target.value)} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Minimum Stock Level</label>
              <input className="form-input" type="number" value={minStockLevel} onChange={e => setMinStockLevel(e.target.value)} placeholder="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={status} onChange={e => setStatus(e.target.value as 'active' | 'inactive')}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | undefined>();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadProducts = useCallback(async () => {
    try {
      const list = await api.getProducts();
      setProducts(list);
    } catch (err) {
      console.error('Failed to load products:', err);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const isExpiring = (date?: string) => {
    if (!date) return false;
    const d = new Date(date);
    const m = new Date();
    m.setMonth(m.getMonth() + 3);
    return !Number.isNaN(d.getTime()) && d < m;
  };

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

  const filtered = products.filter(p =>
    (filterCat === 'All' || p.category === filterCat) &&
    (filterStatus === 'all' || p.status === filterStatus) &&
    (p.name.toLowerCase().includes(search.toLowerCase()) || p.code.toLowerCase().includes(search.toLowerCase()))
  );

  const totalCount = filtered.length;
  const totalPages = Math.max(Math.ceil(totalCount / rowsPerPage), 1);
  const startEntry = totalCount === 0 ? 0 : (page - 1) * rowsPerPage + 1;
  const endEntry = Math.min(page * rowsPerPage, totalCount);
  const paginated = filtered.slice((page - 1) * rowsPerPage, page * rowsPerPage);

  const getPageNums = (): number[] => {
    const arr: number[] = [];
    if (totalPages <= 3) {
      for (let i = 1; i <= totalPages; i++) arr.push(i);
    } else if (page <= 2) {
      arr.push(1, 2, 3);
    } else if (page >= totalPages - 1) {
      arr.push(totalPages - 2, totalPages - 1, totalPages);
    } else {
      arr.push(page - 1, page, page + 1);
    }
    return arr;
  };

  const navBtnStyle = (dis: boolean): React.CSSProperties => ({
    minWidth: 30, height: 30, borderRadius: 6,
    border: '1px solid var(--border)',
    background: 'var(--white)',
    cursor: dis ? 'not-allowed' : 'pointer',
    color: dis ? 'var(--gray-300)' : 'var(--gray-600)',
    fontSize: 12, fontWeight: 700,
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px',
  });

  const pageNumStyle = (cur: boolean): React.CSSProperties => ({
    width: 30, height: 30, borderRadius: 6,
    border: '1px solid',
    borderColor: cur ? '#059669' : 'var(--border)',
    background: cur ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
    color: cur ? '#fff' : 'var(--gray-600)',
    fontSize: 13, fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: cur ? '0 2px 8px rgba(16, 185, 129, 0.35)' : 'none',
  });

  const chipStyle = (active: boolean): React.CSSProperties => ({
    padding: '5px 12px', borderRadius: 20,
    border: '1.5px solid', borderColor: active ? '#059669' : 'var(--border)',
    background: active ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
    color: active ? '#fff' : 'var(--text-secondary)',
    fontWeight: 600, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
    boxShadow: active ? '0 2px 8px rgba(16, 185, 129, 0.3)' : 'none',
    transition: 'var(--transition)',
  });

  return (
    <div>
      {/* Page Header - Title left, Button right */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Products</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>
            Manage your fertilizer products catalog &middot; {totalCount} products
          </p>
        </div>
        <button className="btn btn-primary" id="add-product-btn" style={{ flexShrink: 0 }}
          onClick={() => { setEditProduct(undefined); setShowModal(true); }}>
          + Add Product
        </button>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Products', value: products.length, icon: 'box', color: 'emerald' },
          { label: 'Active', value: products.filter(p => p.status === 'active').length, icon: 'ok', color: 'emerald' },
          { label: 'Low Stock', value: products.filter(p => (p.stock || 0) < p.min_stock_level).length, icon: 'warn', color: 'amber' },
          { label: 'Expiring Soon', value: products.filter(p => isExpiring(p.exp_date)).length, icon: 'cal', color: 'red' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Search + Filter Bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search by name or code..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="product-search"
          />
        </div>
        <select value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}
          style={{ padding: '8px 12px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, minWidth: 140, cursor: 'pointer' }}>
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <button key={cat} style={chipStyle(filterCat === cat)} onClick={() => { setFilterCat(cat); setPage(1); }}>{cat}</button>
          ))}
        </div>
      </div>

      {/* Table Card */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Product', 'Category', 'Brand / Unit', 'Purchase Price', 'Selling Price', 'GST', 'Stock', 'Expiry', 'Status', 'Actions'].map(col => (
                  <th key={col} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', background: 'var(--gray-50)', borderBottom: '2px solid var(--border)', whiteSpace: 'nowrap' }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={11} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)', fontSize: 14 }}>No products found</td>
                </tr>
              ) : paginated.map((p, idx) => {
                const sc = (p.stock || 0) === 0 ? 'out' : (p.stock || 0) < p.min_stock_level ? 'low' : 'ok';
                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', transition: 'var(--transition)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{p.code}</div>
                    </td>
                    <td style={{ padding: '11px 14px' }}><span className="badge badge-info">{p.category}</span></td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{p.brand}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{p.unit}</div>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 13 }}>{formatCurrency(p.purchase_price)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 700 }}>{formatCurrency(p.selling_price)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 13 }}>{p.gst_rate}%</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 700, fontSize: 13, color: sc === 'out' ? 'var(--red-500)' : sc === 'low' ? 'var(--amber-500)' : 'var(--emerald-600)' }}>{p.stock} units</div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Min: {p.min_stock_level}</div>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontSize: 12 }}>{formatDate(p.exp_date)}</div>
                      {isExpiring(p.exp_date) && <span className="badge badge-warning" style={{ fontSize: 10 }}>Expiring</span>}
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      {p.status === 'active'
                        ? <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>Active</span>
                        : <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#991B1B', fontSize: 11, fontWeight: 700 }}>Inactive</span>}
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button title="Edit" aria-label="Edit Product" className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 8px', borderRadius: 8, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                          onClick={() => { setEditProduct(p); setShowModal(true); }}><Pencil size={15} /></button>
                        <button title="View" className="btn btn-sm btn-ghost" style={{ padding: '5px 9px', borderRadius: 8 }}>View</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 10 }}>
          <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
            Showing {startEntry} to {endEntry} of {totalCount} entries
          </span>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <button onClick={() => setPage(1)} disabled={page === 1} style={navBtnStyle(page === 1)}>First</button>
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={navBtnStyle(page === 1)}>Prev</button>
            {getPageNums().map(n => (
              <button key={n} onClick={() => setPage(n)} style={pageNumStyle(page === n)}>{n}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} style={navBtnStyle(page >= totalPages)}>Next</button>
            <button onClick={() => setPage(totalPages)} disabled={page >= totalPages} style={navBtnStyle(page >= totalPages)}>Last</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>Rows per page:</span>
            <select value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
              style={{ padding: '4px 8px', height: 32, borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, cursor: 'pointer' }}>
              {ROWS_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </div>

      {showModal && (
        <ProductModal
          product={editProduct}
          onClose={() => setShowModal(false)}
          onSaved={loadProducts}
        />
      )}
    </div>
  );
};

export default Products;
