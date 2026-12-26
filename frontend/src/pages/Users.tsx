import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  Users as UsersIcon, 
  UserPlus, 
  ShieldCheck, 
  HardHat, 
  Wrench, 
  Briefcase, 
  Receipt, 
  Package, 
  Search, 
  Phone, 
  Calendar, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface ManagedUser {
  id: number;
  username: string;
  first_name?: string;
  last_name?: string;
  full_name: string;
  email?: string;
  role: string;
  phone: string;
  is_active: boolean;
  date_joined?: string;
  last_login?: string | null;
}

const AVAILABLE_ROLES = [
  { name: 'Administrator', icon: '👑', color: 'emerald', desc: 'Full administrative access and shop control' },
  { name: 'Labour', icon: '🛠️', color: 'amber', desc: 'Godown bag loading/unloading and warehouse handling' },
  { name: 'Worker', icon: '👷', color: 'blue', desc: 'Shop assistance, packing, stock sorting and transport' },
  { name: 'Manager', icon: '💼', color: 'purple', desc: 'Store supervision, purchase orders and approvals' },
  { name: 'Cashier', icon: '🧾', color: 'emerald', desc: 'Counter POS billing, tax receipts and daily cash register' },
  { name: 'Store Keeper', icon: '📦', color: 'indigo', desc: 'Inward consignments, lot verification and inventory' },
];

const INITIAL_FALLBACK_USERS: ManagedUser[] = [
  {
    id: 1,
    username: 'admin',
    full_name: 'System Administrator',
    role: 'Administrator',
    phone: '9876543210',
    email: 'admin@fertilizerpro.com',
    is_active: true,
    date_joined: '2026-09-01T10:00:00Z',
  },
  {
    id: 2,
    username: 'ramesh_labour',
    full_name: 'Ramesh Naik',
    role: 'Labour',
    phone: '9876543215',
    email: 'ramesh_labour@fertilizerpro.com',
    is_active: true,
    date_joined: '2026-09-10T11:30:00Z',
  },
  {
    id: 3,
    username: 'suresh_worker',
    full_name: 'Suresh Gowda',
    role: 'Worker',
    phone: '9876543216',
    email: 'suresh_worker@fertilizerpro.com',
    is_active: true,
    date_joined: '2026-09-12T14:15:00Z',
  },
  {
    id: 4,
    username: 'manjunath_labour',
    full_name: 'Manjunath Patil',
    role: 'Labour',
    phone: '9876543217',
    email: 'manjunath_labour@fertilizerpro.com',
    is_active: true,
    date_joined: '2026-09-15T09:45:00Z',
  },
  {
    id: 5,
    username: 'anand_store',
    full_name: 'Anand Kumar',
    role: 'Store Keeper',
    phone: '9876543214',
    email: 'anand_store@fertilizerpro.com',
    is_active: true,
    date_joined: '2026-09-18T16:20:00Z',
  },
];

const Users: React.FC = () => {
  const { user: currentAuthUser } = useAuth();
  const [users, setUsers] = useState<ManagedUser[]>(() => {
    try {
      const stored = localStorage.getItem('fertilizer_managed_users');
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return INITIAL_FALLBACK_USERS;
  });

  const [search, setSearch] = useState('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Inactive'>('All');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<ManagedUser | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    role: 'Worker',
    phone: '',
    password: '',
    email: '',
    is_active: true,
  });

  // Save users to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('fertilizer_managed_users', JSON.stringify(users));
    } catch (e) {
      console.error(e);
    }
  }, [users]);

  // Handlers for Add User
  const handleOpenAddModal = () => {
    setFormData({
      username: '',
      full_name: '',
      role: 'Labour',
      phone: '',
      password: '',
      email: '',
      is_active: true,
    });
    setShowAddModal(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username.trim()) {
      toast.error('Username is required');
      return;
    }
    if (!formData.full_name.trim()) {
      toast.error('Full Name is required');
      return;
    }

    const usernameLower = formData.username.trim().toLowerCase();
    if (users.some(u => u.username.toLowerCase() === usernameLower)) {
      toast.error(`Username "${usernameLower}" already exists`);
      return;
    }

    const newUser: ManagedUser = {
      id: Date.now(),
      username: usernameLower,
      full_name: formData.full_name.trim(),
      role: formData.role,
      phone: formData.phone.trim(),
      email: formData.email.trim() || `${usernameLower}@fertilizerpro.com`,
      is_active: formData.is_active,
      date_joined: new Date().toISOString(),
    };

    setUsers(prev => [newUser, ...prev]);
    toast.success(`User ${newUser.full_name} created successfully!`);
    setShowAddModal(false);
  };

  // Handlers for Edit User
  const handleOpenEditModal = (u: ManagedUser) => {
    setEditingUser(u);
    setFormData({
      username: u.username,
      full_name: u.full_name,
      role: u.role,
      phone: u.phone || '',
      password: '',
      email: u.email || '',
      is_active: u.is_active,
    });
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setUsers(prev =>
      prev.map(u => (u.id === editingUser.id ? {
        ...u,
        full_name: formData.full_name.trim(),
        role: formData.role,
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        is_active: formData.is_active,
      } : u))
    );
    toast.success(`User ${editingUser.username} updated successfully!`);
    setEditingUser(null);
  };

  // Toggle active status
  const handleToggleStatus = (userToToggle: ManagedUser) => {
    const updatedStatus = !userToToggle.is_active;
    setUsers(prev =>
      prev.map(u => (u.id === userToToggle.id ? { ...u, is_active: updatedStatus } : u))
    );
    toast.success(`${userToToggle.full_name} is now ${updatedStatus ? 'Active' : 'Inactive'}`);
  };

  // Delete user
  const handleDeleteUser = () => {
    if (!deleteConfirmUser) return;
    if (deleteConfirmUser.username === 'admin') {
      toast.error('System Administrator cannot be deleted.');
      setDeleteConfirmUser(null);
      return;
    }

    setUsers(prev => prev.filter(u => u.id !== deleteConfirmUser.id));
    toast.success(`User ${deleteConfirmUser.username} deleted.`);
    setDeleteConfirmUser(null);
  };

  // Filtered users
  const filteredUsers = users.filter(u => {
    const query = search.toLowerCase();
    const matchesSearch =
      u.full_name.toLowerCase().includes(query) ||
      u.username.toLowerCase().includes(query) ||
      (u.phone && u.phone.includes(query)) ||
      u.role.toLowerCase().includes(query);

    const matchesRole =
      selectedRoleFilter === 'All' ||
      u.role.toLowerCase() === selectedRoleFilter.toLowerCase() ||
      (selectedRoleFilter === 'Labour/Worker' && (u.role.toLowerCase() === 'labour' || u.role.toLowerCase() === 'worker'));

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && u.is_active) ||
      (statusFilter === 'Inactive' && !u.is_active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  // Calculate statistics
  const totalCount = users.length;
  const adminCount = users.filter(u => u.role.toLowerCase().includes('admin')).length;
  const labourCount = users.filter(u => u.role.toLowerCase() === 'labour').length;
  const workerCount = users.filter(u => u.role.toLowerCase() === 'worker').length;
  const activeCount = users.filter(u => u.is_active).length;

  const getRoleBadge = (roleName: string) => {
    const r = roleName.toLowerCase();
    if (r.includes('admin')) {
      return (
        <span className="role-tag role-tag-admin">
          <ShieldCheck size={13} /> {roleName}
        </span>
      );
    }
    if (r === 'labour') {
      return (
        <span className="role-tag role-tag-labour">
          <Wrench size={13} /> Labour
        </span>
      );
    }
    if (r === 'worker') {
      return (
        <span className="role-tag role-tag-worker">
          <HardHat size={13} /> Worker
        </span>
      );
    }
    if (r === 'manager') {
      return (
        <span className="role-tag role-tag-manager">
          <Briefcase size={13} /> Manager
        </span>
      );
    }
    if (r === 'cashier') {
      return (
        <span className="role-tag role-tag-cashier">
          <Receipt size={13} /> Cashier
        </span>
      );
    }
    return (
      <span className="role-tag role-tag-store">
        <Package size={13} /> {roleName}
      </span>
    );
  };

  return (
    <div className="users-page-container">
      {/* Dynamic Fertilizer Header Banner with Radiant Gradient & Swaying Animation */}
      <div className="agri-hero-banner">
        <div className="agri-hero-content">
          <div className="agri-hero-badge">
            <span className="hero-sprout-icon">🌱</span>
            <span>Fertilizer Shop Staff & Access Control</span>
            <span className="badge-live-pulse" />
          </div>
          <h1 className="agri-hero-title">User & Staff Management</h1>
          <p className="agri-hero-subtitle">
            Configure system roles for Store Administrators, Godown Labour, Warehouse Workers, Cashiers, and Managers.
          </p>
        </div>

        {/* Action Button & Fertilizer Animated Emblem */}
        <div className="agri-hero-actions">
          <button className="btn-agri-hero-primary" onClick={handleOpenAddModal}>
            <UserPlus size={18} />
            <span>Add New User / Worker</span>
          </button>
        </div>

        {/* Floating Decorative Fertilizer Leaf and Sprout elements */}
        <div className="banner-agri-watermark">
          <div className="animated-fertilizer-sprout">🌿</div>
        </div>
      </div>

      {/* Vibrant Gradient Stat Cards */}
      <div className="users-stats-grid">
        <div className="user-stat-card stat-gradient-emerald">
          <div className="user-stat-icon-wrap">
            <UsersIcon size={24} />
          </div>
          <div className="user-stat-info">
            <span className="user-stat-label">Total Shop Users</span>
            <div className="user-stat-number">{totalCount}</div>
            <span className="user-stat-sub">{activeCount} Currently Active</span>
          </div>
        </div>

        <div className="user-stat-card stat-gradient-amber">
          <div className="user-stat-icon-wrap">
            <Wrench size={24} />
          </div>
          <div className="user-stat-info">
            <span className="user-stat-label">Godown Labour</span>
            <div className="user-stat-number">{labourCount}</div>
            <span className="user-stat-sub">Rake Unloading & Heavy Stacking</span>
          </div>
        </div>

        <div className="user-stat-card stat-gradient-cyan">
          <div className="user-stat-icon-wrap">
            <HardHat size={24} />
          </div>
          <div className="user-stat-info">
            <span className="user-stat-label">General Workers</span>
            <div className="user-stat-number">{workerCount}</div>
            <span className="user-stat-sub">Packing, Sorting & Farm Delivery</span>
          </div>
        </div>

        <div className="user-stat-card stat-gradient-purple">
          <div className="user-stat-icon-wrap">
            <ShieldCheck size={24} />
          </div>
          <div className="user-stat-info">
            <span className="user-stat-label">Administrators</span>
            <div className="user-stat-number">{adminCount}</div>
            <span className="user-stat-sub">Full Billing & Statutory Access</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="users-toolbar-card">
        <div className="toolbar-search-wrap">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            className="users-search-input"
            placeholder="Search by worker name, username, phone, or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="clear-search-btn" onClick={() => setSearch('')}>✕</button>
          )}
        </div>

        {/* Role Pill Filters */}
        <div className="toolbar-role-chips">
          {['All', 'Administrator', 'Labour', 'Worker', 'Labour/Worker', 'Cashier', 'Manager', 'Store Keeper'].map(role => (
            <button
              key={role}
              type="button"
              className={`role-chip ${selectedRoleFilter === role ? 'active' : ''}`}
              onClick={() => setSelectedRoleFilter(role)}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="toolbar-status-filter">
          <select
            className="status-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Users Data Grid / Cards */}
      <div className="users-grid">
        {filteredUsers.length === 0 ? (
          <div className="users-empty-state">
            <div className="empty-sprout-icon">🌱</div>
            <h3>No users found matching your search</h3>
            <p>Try searching with another keyword or click below to add a new worker/labour.</p>
            <button className="btn-agri-hero-primary" onClick={handleOpenAddModal} style={{ marginTop: 14 }}>
              <UserPlus size={16} /> Add User
            </button>
          </div>
        ) : (
          filteredUsers.map((u) => {
            const isCurrentUser = currentAuthUser?.username === u.username;
            return (
              <div key={u.id} className={`user-card-item ${!u.is_active ? 'user-card-inactive' : ''}`}>
                <div className="user-card-header">
                  <div className="user-avatar-wrap">
                    <span className="user-avatar-icon">
                      {u.role.toLowerCase().includes('admin') ? '👑' :
                       u.role.toLowerCase() === 'labour' ? '🛠️' :
                       u.role.toLowerCase() === 'worker' ? '👷' :
                       u.role.toLowerCase() === 'manager' ? '💼' :
                       u.role.toLowerCase() === 'cashier' ? '🧾' : '📦'}
                    </span>
                    <span className={`status-indicator ${u.is_active ? 'active-pulse' : 'inactive-dot'}`} />
                  </div>

                  <div className="user-header-text">
                    <div className="user-name-row">
                      <h3 className="user-display-name">{u.full_name}</h3>
                      {isCurrentUser && (
                        <span className="current-user-tag">You</span>
                      )}
                    </div>
                    <span className="user-username-handle">@{u.username}</span>
                  </div>

                  <div className="user-card-actions">
                    <button
                      className="card-action-btn edit-btn"
                      title="Edit User Details"
                      onClick={() => handleOpenEditModal(u)}
                    >
                      <Edit3 size={15} />
                    </button>
                    {u.username !== 'admin' && (
                      <button
                        className="card-action-btn delete-btn"
                        title="Delete User"
                        onClick={() => setDeleteConfirmUser(u)}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="user-card-role-section">
                  {getRoleBadge(u.role)}
                  <span className={`status-pill ${u.is_active ? 'status-pill-active' : 'status-pill-inactive'}`}>
                    {u.is_active ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="user-card-meta">
                  <div className="meta-row">
                    <Phone size={14} className="meta-icon" />
                    <span>{u.phone || 'No phone recorded'}</span>
                  </div>
                  <div className="meta-row">
                    <Calendar size={14} className="meta-icon" />
                    <span>
                      Joined {u.date_joined ? new Date(u.date_joined).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'}
                    </span>
                  </div>
                </div>

                <div className="user-card-footer">
                  <button
                    className={`btn-status-toggle ${u.is_active ? 'btn-deactivate' : 'btn-activate'}`}
                    onClick={() => handleToggleStatus(u)}
                  >
                    {u.is_active ? 'Deactivate Access' : 'Activate Access'}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal modal-agri" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="modal-agri-header">
              <div className="modal-title-with-icon">
                <span className="modal-agri-icon">🌱</span>
                <div>
                  <h3>Add New User / Staff Member</h3>
                  <p>Register Administrator, Labour, or Worker accounts for shop operations</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowAddModal(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateUser}>
              <div className="modal-body space-y-4">
                <div className="form-group">
                  <label className="agri-form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Naik"
                    className="agri-form-input"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="agri-form-label">Username *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ramesh_labour"
                      className="agri-form-input"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="agri-form-label">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      className="agri-form-input"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="agri-form-label">Assign Role *</label>
                  <div className="role-options-grid">
                    {AVAILABLE_ROLES.map((r) => {
                      const isSelected = formData.role.toLowerCase() === r.name.toLowerCase();
                      return (
                        <div
                          key={r.name}
                          className={`role-option-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => setFormData({ ...formData, role: r.name })}
                        >
                          <span className="role-option-icon">{r.icon}</span>
                          <div className="role-option-text">
                            <span className="role-name">{r.name}</span>
                            <span className="role-desc">{r.desc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="agri-form-label">Login Password</label>
                    <input
                      type="password"
                      placeholder="Default: password123"
                      className="agri-form-input"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="agri-form-label">Email Address (Optional)</label>
                    <input
                      type="email"
                      placeholder="worker@fertilizerpro.com"
                      className="agri-form-input"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group checkbox-row">
                  <label className="custom-switch-label">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    <span className="switch-text">Set account as Active immediately</span>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-agri-hero-primary">
                  <Sparkles size={16} /> Save & Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="modal-overlay" onClick={() => setEditingUser(null)}>
          <div className="modal modal-agri" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500 }}>
            <div className="modal-agri-header">
              <div className="modal-title-with-icon">
                <span className="modal-agri-icon">✏️</span>
                <div>
                  <h3>Edit User: {editingUser.username}</h3>
                  <p>Update assigned role, phone number or reset credentials</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setEditingUser(null)}>✕</button>
            </div>

            <form onSubmit={handleUpdateUser}>
              <div className="modal-body space-y-4">
                <div className="form-group">
                  <label className="agri-form-label">Full Name *</label>
                  <input
                    type="text"
                    required
                    className="agri-form-input"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="agri-form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="agri-form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="agri-form-label">Change Role</label>
                  <div className="role-options-grid">
                    {AVAILABLE_ROLES.map((r) => {
                      const isSelected = formData.role.toLowerCase() === r.name.toLowerCase();
                      return (
                        <div
                          key={r.name}
                          className={`role-option-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => setFormData({ ...formData, role: r.name })}
                        >
                          <span className="role-option-icon">{r.icon}</span>
                          <div className="role-option-text">
                            <span className="role-name">{r.name}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="form-group">
                  <label className="agri-form-label">Reset Password (leave empty to keep current)</label>
                  <input
                    type="password"
                    placeholder="Enter new password if needed"
                    className="agri-form-input"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>

                <div className="form-group checkbox-row">
                  <label className="custom-switch-label">
                    <input
                      type="checkbox"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    />
                    <span className="switch-text">Active User Account</span>
                  </label>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn-agri-hero-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmUser && (
        <div className="modal-overlay" onClick={() => setDeleteConfirmUser(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Delete Staff Member</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setDeleteConfirmUser(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.5 }}>
                Are you sure you want to delete user <strong>{deleteConfirmUser.full_name}</strong> (@{deleteConfirmUser.username})?
              </p>
              <p style={{ fontSize: 12, color: '#6b7280', marginTop: 8 }}>
                This user will no longer be able to log in to the Fertilizer Management System.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirmUser(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDeleteUser}>
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
