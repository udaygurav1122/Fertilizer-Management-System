import React, { useState, useEffect, useCallback } from 'react';
import { formatDate } from '../data/mockData';
import { api } from '../services/api';

interface InventoryRow {
  id: number;
  product_id: number;
  product_name: string;
  product_code: string;
  category: string;
  unit: string;
  available_stock: number;
  min_stock: number;
  status: string;
  last_updated: string;
}

const ROWS_OPTIONS = [5, 10, 25, 50];

const Inventory: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryRow[]>([]);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('all');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadInventory = useCallback(async () => {
    try {
      const list = await api.getInventory();
      setInventory(list);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    }
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const filtered = inventory.filter(i => {
    const matchSearch =
      (i.product_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (i.product_code || '').toLowerCase().includes(search.toLowerCase()) ||
      (i.category || '').toLowerCase().includes(search.toLowerCase());
    if (tab === 'all') return matchSearch;
    if (tab === 'low') return matchSearch && i.status === 'low_stock';
    if (tab === 'out') return matchSearch && i.status === 'out_of_stock';
    if (tab === 'ok') return matchSearch && i.status === 'in_stock';
    return matchSearch;
  });

  const totalStock = inventory.reduce((a, i) => a + i.available_stock, 0);
  const lowCount = inventory.filter(i => i.status === 'low_stock').length;
  const outCount = inventory.filter(i => i.status === 'out_of_stock').length;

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

  const statusBadge = (status: string) => {
    switch (status) {
      case 'in_stock':
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#DCFCE7', color: '#166534', fontSize: 11, fontWeight: 700 }}>In Stock</span>;
      case 'low_stock':
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEF3C7', color: '#92400E', fontSize: 11, fontWeight: 700 }}>Low Stock</span>;
      default:
        return <span style={{ display: 'inline-flex', padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#991B1B', fontSize: 11, fontWeight: 700 }}>Out of Stock</span>;
    }
  };

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Inventory</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Monitor and manage fertilizer stock levels &middot; {totalCount} products</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button className="btn btn-secondary" style={{ padding: '8px 14px' }}>Stock In</button>
          <button className="btn btn-secondary" style={{ padding: '8px 14px' }}>Stock Out</button>
          <button className="btn btn-primary" style={{ padding: '8px 14px' }}>Adjustment</button>
        </div>
      </div>

      {/* Stat Grid */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Products', value: inventory.length, icon: 'box', color: 'emerald' },
          { label: 'Total Stock Units', value: totalStock.toLocaleString(), icon: 'ok', color: 'blue' },
          { label: 'Low Stock', value: lowCount, icon: 'warn', color: 'amber' },
          { label: 'Out of Stock', value: outCount, icon: 'time', color: 'red' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Search & Tabs */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search by product name, code or brand..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="inventory-search"
          />
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {[
            ['all', 'All Products'],
            ['ok', 'In Stock'],
            ['low', 'Low Stock'],
            ['out', 'Out of Stock']
          ].map(([val, label]) => (
            <button key={val} style={chipStyle(tab === val)} onClick={() => { setTab(val); setPage(1); }}>{label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ borderRadius: 14 }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['S.No', 'Product', 'Category', 'Available Stock', 'Min Stock', 'Stock Level', 'Expiry Date', 'Status', 'Last Updated', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No inventory records found</td></tr>
              ) : paginated.map((item, idx) => {
                const pct = Math.min(100, (item.available_stock / Math.max(item.min_stock * 2, item.available_stock, 1)) * 100);
                return (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{item.product_name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.product_code}</div>
                    </td>
                    <td style={{ padding: '11px 14px' }}><span className="badge badge-info">{item.category || 'General'}</span></td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: item.status === 'out_of_stock' ? 'var(--red-500)' : item.status === 'low_stock' ? 'var(--amber-500)' : 'var(--emerald-600)' }}>
                        {item.available_stock} {item.unit}
                      </div>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 13 }}>{item.min_stock} {item.unit}</td>
                    <td style={{ padding: '11px 14px', minWidth: 120 }}>
                      <div className="progress-bar" style={{ marginBottom: 4, height: 6, borderRadius: 3, background: 'var(--gray-200)', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: item.status === 'out_of_stock' ? 'var(--red-500)' : item.status === 'low_stock' ? 'var(--amber-500)' : 'var(--emerald-500)',
                          borderRadius: 3
                        }}></div>
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-secondary)' }}>{Math.round(pct)}% safe level</div>
                    </td>
                    <td style={{ padding: '11px 14px', fontSize: 12 }}>—</td>
                    <td style={{ padding: '11px 14px' }}>{statusBadge(item.status)}</td>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--text-secondary)' }}>{formatDate(item.last_updated)}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          className="btn btn-sm btn-emerald-outline"
                          style={{ padding: '5px 9px', borderRadius: 8 }}
                          onClick={async () => {
                            await api.updateInventory(item.id, { available_stock: item.available_stock + 1 });
                            loadInventory();
                          }}
                        >
                          +1
                        </button>
                        <button
                          className="btn btn-sm btn-ghost"
                          style={{ padding: '5px 9px', borderRadius: 8 }}
                          onClick={async () => {
                            await api.updateInventory(item.id, { available_stock: Math.max(0, item.available_stock - 1) });
                            loadInventory();
                          }}
                        >
                          -1
                        </button>
                      </div>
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
            <select value={rowsPerPage} onChange={e => { setRowsPerPage(Number(e.target.value)); setPage(1); }} style={{ padding: '4px 8px', height: 32, borderRadius: 6, border: '1px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)', fontWeight: 600, cursor: 'pointer' }}>
              {ROWS_OPTIONS.map(n => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Inventory;
