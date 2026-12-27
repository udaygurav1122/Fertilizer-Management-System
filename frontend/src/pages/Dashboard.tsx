import React, { useEffect, useState } from 'react';
import { mockDashboardStats, formatCurrency, formatDate, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';

const StatCard = ({ label, value, icon, color, change }: { label: string; value: string; icon: string; color: string; change?: string; up?: boolean }) => (
  <div className={`stat-card ${color}`}>
    <div className={`stat-icon ${color}`}>{icon}</div>
    <div className="stat-info">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      {change && <div className="stat-change up">↑ {change}</div>}
    </div>
  </div>
);

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState(mockDashboardStats);
  const [sales, setSales] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([
      api.getDashboardStats().catch(() => null),
      api.getSales().catch(() => []),
      api.getPayments().catch(() => []),
      api.getInventory().catch(() => []),
      api.getCustomers().catch(() => []),
    ]).then(([st, sList, pList, invList, cList]) => {
      if (st) {
        setStats(prev => ({
          ...prev,
          today_sales: st.today_sales ?? 0,
          month_sales: st.month_sales ?? 0,
          total_sales: st.total_sales ?? 0,
          total_outstanding: st.total_receivables ?? 0,
          overdue_amount: st.overdue_receivables ?? 0,
          total_products: st.total_products ?? 0,
          total_customers: st.total_customers ?? 0,
          low_stock_count: st.low_stock_count ?? 0,
        }));
      }
      setSales(sList);
      setPayments(pList);
      setInventory(invList);
      setCustomers(cList);
    });
  }, []);

  const s = stats;
  const lowStock = inventory.filter(i => i.status === 'low_stock' || i.status === 'out_of_stock');
  const overdue = customers.filter(c => Number(c.overdue || 0) > 0);

  return (
    <div>
      {/* Summary Banner with Rich Gradient & Animated Fertilizer Plant */}
      <div className="summary-tile">
        <div className="summary-tile-inner">
          <div className="summary-tile-content">
            <div className="summary-tile-date">
              <span className="summary-calendar-icon">📅</span>
              <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
              <span className="agri-live-badge">🌱 Live Crop Season</span>
            </div>
            <div className="summary-tile-title">Today's Business Summary</div>
            <div className="summary-stats-pills">
              <div className="summary-stat-pill">
                <span className="stat-pill-label">Sales</span>
                <strong className="stat-pill-val">{formatCurrency(s.today_sales)}</strong>
              </div>
              <div className="summary-stat-pill">
                <span className="stat-pill-label">Collected</span>
                <strong className="stat-pill-val">{formatCurrency(s.today_collection)}</strong>
              </div>
              <div className="summary-stat-pill">
                <span className="stat-pill-label">New Customers</span>
                <strong className="stat-pill-val">{s.new_customers}</strong>
              </div>
              <div className="summary-stat-pill">
                <span className="stat-pill-label">Low Stock</span>
                <strong className="stat-pill-val pill-warning">{s.low_stock_count}</strong>
              </div>
            </div>
          </div>

          {/* Attractive Animated Fertilizer Plant & Bio-Nutrients Graphic */}
          <div className="summary-fertilizer-graphic">
            <div className="fertilizer-pot-halo" />
            <div className="fertilizer-swaying-sprout" title="Healthy Crop Yield & Fertilizer Management">
              🌿
            </div>
            <div className="floating-fertilizer-bead bead-1" title="Nitrogen (N)">N</div>
            <div className="floating-fertilizer-bead bead-2" title="Phosphorus (P)">P</div>
            <div className="floating-fertilizer-bead bead-3" title="Potassium (K)">K</div>
          </div>
        </div>
      </div>

      {/* Sales Stats */}
      <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📊 Sales Overview</div>
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <StatCard label="Today's Sales" value={formatCurrency(s.today_sales)} icon="🧾" color="emerald" change="12% vs yesterday" />
        <StatCard label="Week Sales" value={formatCurrency(s.week_sales)} icon="📅" color="blue" change="8% vs last week" />
        <StatCard label="Month Sales" value={formatCurrency(s.month_sales)} icon="📆" color="purple" change="15% vs last month" />
        <StatCard label="Total Sales" value={formatCurrency(s.total_sales)} icon="📈" color="emerald" />
      </div>

      {/* Financial Stats */}
      <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>💰 Payments & Outstanding</div>
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <StatCard label="Total Collected" value={formatCurrency(s.total_collected)} icon="✅" color="emerald" />
        <StatCard label="Outstanding" value={formatCurrency(s.total_outstanding)} icon="⏰" color="amber" />
        <StatCard label="Today's Collection" value={formatCurrency(s.today_collection)} icon="💵" color="blue" />
        <StatCard label="Overdue Amount" value={formatCurrency(s.overdue_amount)} icon="⚠️" color="red" />
      </div>

      {/* Inventory Stats */}
      <div style={{ marginBottom: 8, fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>📋 Inventory & Customers</div>
      <div className="stat-grid" style={{ marginBottom: 28 }}>
        <StatCard label="Total Products" value={String(s.total_products)} icon="📦" color="blue" />
        <StatCard label="Total Stock (Units)" value={s.total_stock.toLocaleString()} icon="🏭" color="emerald" />
        <StatCard label="Low Stock Products" value={String(s.low_stock_count)} icon="🔴" color="red" />
        <StatCard label="Total Customers" value={String(s.total_customers)} icon="👨‍🌾" color="purple" />
      </div>

      {/* Bottom Grid */}
      <div className="grid-2" style={{ gap: 18 }}>
        {/* Recent Sales */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🧾 Recent Sales</div>
            <a href="/sales" className="btn btn-sm btn-ghost">View All →</a>
          </div>
          <div className="card-body" style={{ padding: '12px 0 0' }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 5).map(sale => (
                    <tr key={sale.id}>
                      <td><span className="font-semibold text-emerald">{sale.invoice_number}</span><br /><span className="text-xs text-muted">{formatDate(sale.invoice_date)}</span></td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className={`avatar avatar-sm ${getAvatarColor(sale.customer_id || sale.id)}`}>{getInitials(sale.customer_name || sale.customer?.name || 'C')}</div>
                          <span>{sale.customer_name || sale.customer?.name}</span>
                        </div>
                      </td>
                      <td><strong>{formatCurrency(sale.total_amount)}</strong></td>
                      <td>
                        <span className={`badge ${sale.payment_status === 'paid' ? 'badge-success' : sale.payment_status === 'partial' ? 'badge-warning' : 'badge-danger'}`}>
                          {sale.payment_status === 'paid' ? 'Paid' : sale.payment_status === 'partial' ? 'Partial' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Recent Payments */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">💰 Recent Payments</div>
            <a href="/payments" className="btn btn-sm btn-ghost">View All →</a>
          </div>
          <div className="card-body" style={{ padding: '12px 0 0' }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Method</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.slice(0, 5).map(p => (
                    <tr key={p.id}>
                      <td><span className="font-semibold">{p.payment_id}</span><br /><span className="text-xs text-muted">{formatDate(p.payment_date)}</span></td>
                      <td>{p.customer_name || p.customer?.name}</td>
                      <td><strong className="text-emerald">{formatCurrency(p.amount)}</strong></td>
                      <td><span className="badge badge-info">{p.payment_method}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">🔴 Low Stock Alerts</div>
            <a href="/inventory" className="btn btn-sm btn-ghost">View All →</a>
          </div>
          <div className="card-body">
            {lowStock.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{item.product_name || item.product?.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{item.product_code || item.product?.code} · Min: {item.min_stock}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, fontSize: 15, color: item.status === 'out_of_stock' ? 'var(--red-500)' : 'var(--amber-500)' }}>
                    {item.available_stock} {(item.unit || item.product?.unit || '').split(' ')[0]}
                  </div>
                  <span className={`badge ${item.status === 'out_of_stock' ? 'badge-danger' : 'badge-warning'}`}>
                    {item.status === 'out_of_stock' ? 'Out of Stock' : 'Low Stock'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Overdue Alerts */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">⚠️ Overdue Payment Alerts</div>
            <a href="/receivables" className="btn btn-sm btn-ghost">View All →</a>
          </div>
          <div className="card-body">
            {overdue.map(c => (
              <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div className={`avatar avatar-sm ${getAvatarColor(c.id)}`}>{getInitials(c.name)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{c.mobile}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 700, color: 'var(--red-500)', fontSize: 14 }}>{formatCurrency(c.overdue)}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Overdue</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
