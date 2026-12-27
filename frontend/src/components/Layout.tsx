import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { LogOut } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';

const navItems = [
  {
    group: 'Overview',
    items: [
      { path: '/', label: 'Dashboard', icon: '📊' },
      
    ],
  },
  {
    group: 'Operations',
    items: [
      { path: '/products', label: 'Products', icon: '📦' },
      { path: '/suppliers', label: 'Suppliers', icon: '🚚' },
      { path: '/purchases', label: 'Purchases', icon: '🛒' },
      { path: '/inventory', label: 'Inventory', icon: '📋' },
    ],
  },
  {
    group: 'Sales & Customers',
    items: [
      { path: '/customers', label: 'Customers', icon: '👨‍🌾' },
      { path: '/sales', label: 'Sales & Billing', icon: '🧾' },
      { path: '/payments', label: 'Payments', icon: '💰' },
      { path: '/transactions', label: 'Transactions', icon: '🔄' },
      { path: '/receivables', label: 'Receivables', icon: '⏰' },
    ],
  },
  {
    group: 'Communication',
    items: [
      { path: '/messages', label: 'Messages & Reminders', icon: '📧' },
    ],
  },
  {
    group: 'Finance',
    items: [
      { path: '/expenses', label: 'Expenses', icon: '💸' },
      { path: '/reports', label: 'Reports & Analytics', icon: '📈' },
    ],
  },
  {
    group: 'Administration',
    items: [
      { path: '/users', label: 'User Management', icon: '👥' },
      { path: '/master-data', label: 'Master Data', icon: '🗂️' },
      { path: '/settings', label: 'Settings', icon: '⚙️' },
      { path: '/ai-assistant', label: 'AI Assistant', icon: '🤖' },
    ],
  },
];

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Business overview for today' },
  '/ai-assistant': { title: 'AI Assistant', subtitle: 'Ask anything about your fertilizer business' },
  '/products': { title: 'Products Catalog', subtitle: 'Manage fertilizers, seeds, and agrochemicals' },
  '/suppliers': { title: 'Suppliers', subtitle: 'Fertilizer manufacturers and distributors' },
  '/purchases': { title: 'Purchases', subtitle: 'Record and track inward stock purchases' },
  '/inventory': { title: 'Live Inventory', subtitle: 'Monitor safety stocks, batches, and reorder levels' },
  '/customers': { title: 'Farmers & Customers', subtitle: 'Manage farmers, ledgers, and credit limits' },
  '/sales': { title: 'Sales & Billing', subtitle: 'Fast POS billing, GST tax invoices, and printing' },
  '/payments': { title: 'Payments & Receipts', subtitle: 'Record incoming collections and mode of payment' },
  '/transactions': { title: 'Transactions Ledger', subtitle: 'Double-entry audit trail and running balance' },
  '/receivables': { title: 'Receivables & Dues', subtitle: 'Track outstanding balances and overdue credit' },
  '/messages': { title: 'Messages & Reminders', subtitle: 'Send SMS & WhatsApp payment reminders' },
  '/expenses': { title: 'Shop Expenses', subtitle: 'Log freight, wages, warehouse, and operational costs' },
  '/reports': { title: 'Reports & Analytics', subtitle: 'P&L, GST GSTR-1, stock turnover, and CA export' },
  '/users': { title: 'User Management', subtitle: 'Manage staff, roles (Admin, Labour, Worker), and shop access' },
  '/master-data': { title: 'Master Data', subtitle: 'Configure categories, brands, units, and fertilizer types' },
  '/settings': { title: 'Settings', subtitle: 'Agricultural licenses, printer preferences, and shop profile' },
};

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);

  const { shop } = useShop();
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile sidebar drawer automatically on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 768) {
      setMobileOpen((prev) => !prev);
    } else {
      setCollapsed((prev) => !prev);
    }
  };

  const pageInfo = pageTitles[location.pathname] || { title: shop.name, subtitle: '' };

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  return (
    <div className="app-layout">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Clean Light Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'open' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌱</div>
          <div className="sidebar-logo-text">
            <h1 title={shop.name}>{shop.name}</h1>
            <p>📍 {shop.location || shop.tagline || 'Ranna Belagali'}</p>
          </div>
        </div>

        {/* Navigation Items (Active Stores tab removed completely) */}
        <nav className="sidebar-nav">
          {navItems.map((group) => (
            <div key={group.group}>
              <div className="nav-section-label">{group.group}</div>
              {group.items.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`nav-item ${isActive ? 'active' : ''}`}
                    title={item.label}
                    onClick={() => setMobileOpen(false)}
                  >
                    <span className="nav-item-icon">{item.icon}</span>
                    <span className="nav-item-label">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Sidebar Footer with Operator Info & Logout */}
        <div className="sidebar-footer">
          <div className="shop-badge">
            <div className="shop-badge-avatar">
              {user?.role?.toLowerCase().includes('admin') ? '👑' :
               user?.role?.toLowerCase() === 'labour' ? '🛠️' :
               user?.role?.toLowerCase() === 'worker' ? '👷' : '👤'}
            </div>
            <div className="shop-badge-info">
              <div className="name" title={user?.name || 'Administrator'}>
                {user?.name || 'Administrator'}
              </div>
              <div className="role">
                <span className="role-dot">●</span> {user?.role || 'Administrator'}
              </div>
            </div>
            <button
              type="button"
              className="sidebar-exit-btn"
              onClick={handleLogout}
              title="Sign Out / Logout"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <button
            className="topbar-toggle"
            onClick={handleToggleSidebar}
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? '✕' : collapsed ? '→' : '☰'}
          </button>

          <div className="topbar-title-wrap">
            <div className="topbar-title">{pageInfo.title}</div>
            <div className="topbar-subtitle">{pageInfo.subtitle}</div>
          </div>

          <div className="topbar-actions">
            {/* Active Shop Badge */}
            <div className="topbar-shop" title="Active Shop">
              <span>🏪</span>
              <span>{shop.name}</span>
            </div>

            {/* Notifications Button */}
            <button
              className="topbar-btn"
              title="Notifications"
              id="notif-btn"
              onClick={() => setShowNotifModal(true)}
            >
              🔔
              <span className="topbar-badge">3</span>
            </button>

            {/* Styled Logout Button with modern LogOut Icon */}
            <button
              className="topbar-logout-pill"
              title="Sign Out of Shop"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-content">
          {children}
        </main>
      </div>

      {/* Notifications Modal */}
      {showNotifModal && (
        <div className="modal-overlay" onClick={() => setShowNotifModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h3>🔔 Shop Alerts & Notifications</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowNotifModal(false)}>✕</button>
            </div>
            <div className="modal-body space-y-3">
              {[
                { title: 'Low Stock Alert', msg: 'SSP (Single Super Phosphate) is down to 18 bags (min safety: 60)', type: 'warning', icon: '⚠️', time: '10 mins ago' },
                { title: 'Overdue Collection Notice', msg: 'Farmer Ravi Kumar has ₹20,000 overdue for > 30 days', type: 'danger', icon: '⏰', time: '1 hour ago' },
                { title: 'New Stock Received', msg: 'Inward shipment of 100 bags Urea received from NFL Corp', type: 'success', icon: '✅', time: 'Today 09:30 AM' },
              ].map((n, i) => (
                <div key={i} style={{ padding: '12px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 600, fontSize: '13px', color: '#1f2937' }}>{n.icon} {n.title}</span>
                    <span style={{ fontSize: '10px', color: '#64748b' }}>{n.time}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#4b5563' }}>{n.msg}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
