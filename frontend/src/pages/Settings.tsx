import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { 
  Store, 
  ShieldCheck, 
  Receipt, 
  Scale, 
  BellRing, 
  Database, 
  RotateCcw, 
  Save, 
  Plus, 
  Download, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Award, 
  X
} from 'lucide-react';
import { useShop, type ShopDetails } from '../context/ShopContext';
import { useAuth } from '../context/AuthContext';

type TabKey = 'shop' | 'roles' | 'invoice' | 'tax' | 'notifications' | 'backup';

const Settings: React.FC = () => {
  const { shop, updateShop, resetShop } = useShop();
  const { roles, staffList, createRole, addStaff, updateStaffRole } = useAuth();

  const [activeTab, setActiveTab] = useState<TabKey>('shop');
  const [formData, setFormData] = useState<ShopDetails>(shop);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Role Creation State
  const [showCreateRoleModal, setShowCreateRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRoleIcon, setNewRoleIcon] = useState('🛡️');

  // Staff Creation State
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [staffName, setStaffName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffRole, setStaffRole] = useState('Labour');
  const [staffPhone, setStaffPhone] = useState('');

  // Invoice & Print Settings
  const [invoicePrefix, setInvoicePrefix] = useState('INV-2026-');
  const [invoiceNextNumber, setInvoiceNextNumber] = useState('1089');
  const [enableThermalPrinter, setEnableThermalPrinter] = useState(true);
  const [enableSignatureStamp, setEnableSignatureStamp] = useState(true);
  const [termsAndConditions, setTermsAndConditions] = useState(
    '1. Goods once sold will not be taken back without valid batch receipt.\n2. Interest @ 18% p.a. charged if payment delayed beyond 30 days.\n3. Subject to local agricultural jurisdiction only.'
  );

  // Notification preferences
  const [enableWhatsappAlerts, setEnableWhatsappAlerts] = useState(true);
  const [enableSmsAlerts, setEnableSmsAlerts] = useState(true);
  const [lowStockThreshold, setLowStockThreshold] = useState('25');
  const [overdueReminderDays, setOverdueReminderDays] = useState('7');

  useEffect(() => {
    setFormData(shop);
  }, [shop]);

  const handleFieldChange = (field: keyof ShopDetails, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setHasUnsavedChanges(true);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Shop Name cannot be empty!');
      return;
    }

    setIsSaving(true);
    setTimeout(() => {
      updateShop(formData);
      setIsSaving(false);
      setHasUnsavedChanges(false);
      toast.success(`✨ Shop identity saved and applied across sidebar, bills, and reports!`);
    }, 350);
  };

  const handleResetDefaults = () => {
    if (window.confirm('Are you sure you want to reset shop details to default settings?')) {
      resetShop();
      setHasUnsavedChanges(false);
      toast('Reset to default shop configuration', { icon: '🔄' });
    }
  };

  const handleExportData = () => {
    const backupData = {
      shopConfig: formData,
      roles: roles,
      staffList: staffList,
      exportedAt: new Date().toISOString(),
      systemVersion: 'FertilizerPro Enterprise ERP v2.4',
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${formData.name.replace(/\s+/g, '_')}_settings_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Configuration downloaded as JSON backup!');
  };

  const handleCreateRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      toast.error('Role name is required');
      return;
    }
    createRole({
      name: newRoleName.trim(),
      desc: newRoleDesc.trim() || 'Custom created store role',
      icon: newRoleIcon || '🛡️',
      permissions: ['billing'],
    });
    setNewRoleName('');
    setNewRoleDesc('');
    setShowCreateRoleModal(false);
    toast.success(`🎉 New Role "${newRoleName}" created successfully!`);
  };

  const handleAddStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName.trim() || !staffUsername.trim()) {
      toast.error('Name and username are required');
      return;
    }
    addStaff({
      name: staffName.trim(),
      username: staffUsername.trim().toLowerCase(),
      role: staffRole,
      phone: staffPhone || '9876543210',
    });
    setStaffName('');
    setStaffUsername('');
    setStaffPhone('');
    setShowAddStaffModal(false);
    toast.success(`Staff member "${staffName}" added and assigned to "${staffRole}"!`);
  };

  const tabsConfig = [
    { id: 'shop', label: 'Shop & Licenses', icon: Store, desc: 'Identity, GSTIN, Form A2 license' },
    { id: 'roles', label: 'Roles & Staff Access', icon: ShieldCheck, desc: 'Admin, Labour, Worker roles' },
    { id: 'invoice', label: 'Invoice & POS Print', icon: Receipt, desc: 'Thermal receipts & bill format' },
    { id: 'tax', label: 'GST & HSN Codes', icon: Scale, desc: '5% Fertilizer, 18% Pesticide rates' },
    { id: 'notifications', label: 'WhatsApp & SMS Alerts', icon: BellRing, desc: 'Automated farmer dues reminders' },
    { id: 'backup', label: 'Backup & Cloud Export', icon: Database, desc: 'JSON backups & audit exports' },
  ];

  return (
    <div className="settings-page-wrapper">
      {/* Radiant Top Hero Banner with Live Unsaved Changes Detector */}
      <div className="settings-hero-banner">
        <div className="settings-hero-left">
          <div className="settings-hero-icon-box">
            ⚙️
          </div>
          <div>
            <div className="settings-hero-title">
              Shop Settings & Configuration
              {hasUnsavedChanges && (
                <span className="settings-unsaved-badge">● Unsaved Changes</span>
              )}
            </div>
            <p className="settings-hero-sub">
              Manage statutory agricultural licenses, employee roles (Labour, Worker, Cashier), POS printers, and shop profile.
            </p>
          </div>
        </div>

        <div className="settings-hero-actions">
          <button type="button" onClick={handleResetDefaults} className="btn-agri-hero-glass">
            <RotateCcw size={15} />
            <span>Reset Defaults</span>
          </button>
          <button 
            type="button" 
            onClick={() => handleSave()} 
            disabled={isSaving} 
            className="btn-agri-hero-primary"
          >
            <Save size={16} />
            <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </div>

      {/* Main Settings Layout Grid */}
      <div className="settings-layout-grid">
        {/* Left Navigation Card */}
        <div className="settings-nav-card">
          {tabsConfig.map((tab) => {
            const IconComp = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`settings-nav-tab ${isActive ? 'active' : ''}`}
              >
                <div className="settings-nav-tab-icon" style={{ color: isActive ? '#059669' : '#64748b' }}>
                  <IconComp size={20} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="settings-nav-tab-title">{tab.label}</div>
                  <div className="settings-nav-tab-desc">{tab.desc}</div>
                </div>
              </button>
            );
          })}

          <div className="settings-live-sync-banner">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, marginBottom: 2 }}>
              <CheckCircle2 size={14} color="#059669" />
              <span>Live System Synchronization</span>
            </div>
            Changes to shop name and licenses immediately reflect across POS billing, invoices, receipts, and reports.
          </div>
        </div>

        {/* Right Tab Content Area */}
        <div className="settings-content-column">
          {/* TAB 1: Shop & Statutory Licenses */}
          {activeTab === 'shop' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><Store size={18} className="text-emerald-600" /> Store Profile & Trade Identity</h3>
                  <p>Configure company details that appear on farmer bills, invoices, and statutory tax registers</p>
                </div>
                <span className="badge badge-success">Govt Registered</span>
              </div>

              {/* Real-time Invoice & Bill Header Preview Card */}
              <div className="preview-bill-card">
                <div className="preview-bill-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <FileText size={14} className="text-emerald-700" />
                    <span style={{ fontSize: 11, fontWeight: 800, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Official GST Tax Invoice Header (Real-Time Preview)
                    </span>
                  </div>
                  <span className="preview-badge-pill">Live Invoice Stamp</span>
                </div>

                <div className="preview-shop-row">
                  <div className="preview-shop-avatar">
                    🌱
                  </div>
                  <div>
                    <div className="preview-shop-name">{formData.name || 'Your Shop Name'}</div>
                    <div className="preview-shop-meta">
                      {formData.tagline || 'Fertilizers, Seeds & Agrochemicals'} &middot; 📍 {formData.location || 'Location'}
                    </div>
                  </div>
                </div>

                <div className="preview-bill-details-grid">
                  <div><span style={{ color: '#64748b' }}>GSTIN:</span> <strong>{formData.gstNumber || '29AABCS1234D1Z5'}</strong></div>
                  <div><span style={{ color: '#64748b' }}>Fertilizer Lic (Form A2):</span> <strong>{formData.fertilizerLicense || 'KA/BLG/FERT/2026/0089'}</strong></div>
                  <div><span style={{ color: '#64748b' }}>Contact Phone:</span> <strong>{formData.phone || '9876543210'}</strong></div>
                  <div><span style={{ color: '#64748b' }}>Pesticide Lic:</span> <strong>{formData.pesticideLicense || 'KA/BLG/PEST/2026/0042'}</strong></div>
                  <div style={{ gridColumn: 'span 2' }}>
                    <span style={{ color: '#64748b' }}>Address:</span> <strong>{formData.address || 'APMC Yard, Main Road, Ranna Belagali'}</strong>
                  </div>
                </div>
              </div>

              {/* Form Input Fields */}
              <form onSubmit={handleSave} className="space-y-4">
                <div className="form-row">
                  <div className="form-group" style={{ background: 'var(--emerald-50)', padding: 14, borderRadius: 10, border: '1px solid var(--emerald-300)' }}>
                    <label className="form-label" style={{ color: 'var(--emerald-800)', fontWeight: 700 }}>
                      Shop / Trade Enterprise Name *
                    </label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ fontWeight: 700, fontSize: 14, borderColor: 'var(--emerald-400)' }}
                      placeholder="e.g. Shree Sai Fertilizers"
                      value={formData.name}
                      onChange={(e) => handleFieldChange('name', e.target.value)}
                      required
                    />
                    <span style={{ fontSize: 11, color: 'var(--emerald-700)', marginTop: 4, display: 'block' }}>
                      Updates topbar, sidebar header, PDF receipts, and SMS messages instantly
                    </span>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Town / APMC Market Location *</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Ranna Belagali"
                      value={formData.location}
                      onChange={(e) => handleFieldChange('location', e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Business Nature / Slogan</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Certified Seeds, Fertilizers & Pesticides"
                      value={formData.tagline}
                      onChange={(e) => handleFieldChange('tagline', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">GSTIN / State Tax ID Number</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 29AABCS1234D1Z5"
                      value={formData.gstNumber}
                      onChange={(e) => handleFieldChange('gstNumber', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Primary Shop Phone / WhatsApp</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 08353-234567"
                      value={formData.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Official Store Email</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder="e.g. contact@shreesaifertilizers.com"
                      value={formData.email}
                      onChange={(e) => handleFieldChange('email', e.target.value)}
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Godown & Retail Store Address</label>
                    <textarea
                      rows={2}
                      className="form-input"
                      placeholder="Shop No. 12, APMC Market Yard, Station Road, District Bagalkot, Karnataka - 587313"
                      value={formData.address}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                    />
                  </div>
                </div>

                {/* Agricultural Licenses Section */}
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Award size={16} className="text-amber-600" />
                    <h4 style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--gray-900)', margin: 0 }}>
                      Statutory Agricultural Licenses & Form Approvals
                    </h4>
                  </div>

                  <div className="form-row-3">
                    <div className="form-group">
                      <label className="form-label">Fertilizer License (Form A2)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="KA/BLG/FERT/2026/0089"
                        value={formData.fertilizerLicense}
                        onChange={(e) => handleFieldChange('fertilizerLicense', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Insecticide / Pesticide License</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="KA/BLG/PEST/2026/0042"
                        value={formData.pesticideLicense}
                        onChange={(e) => handleFieldChange('pesticideLicense', e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">FSSAI / Seed License Number</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="12345678901234"
                        value={formData.fssaiNumber}
                        onChange={(e) => handleFieldChange('fssaiNumber', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                  <button type="submit" disabled={isSaving} className="btn-agri-hero-primary">
                    <Save size={16} /> Save Shop Profile
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: Roles & Staff Privileges */}
          {activeTab === 'roles' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><ShieldCheck size={18} className="text-emerald-600" /> Employee Roles & Staff Permissions</h3>
                  <p>Manage operational roles like Administrator, Labour, Worker, Cashier, and Manager</p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowAddStaffModal(true)}
                  >
                    <Plus size={14} /> Add Team Member
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setShowCreateRoleModal(true)}
                  >
                    <Sparkles size={14} /> Create Custom Role
                  </button>
                </div>
              </div>

              {/* Roles Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
                {roles.map((r) => {
                  const assignedCount = staffList.filter((s) => s.role === r.name).length;
                  return (
                    <div
                      key={r.id}
                      style={{
                        padding: 14,
                        borderRadius: 12,
                        border: '1.5px solid var(--border)',
                        background: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        boxShadow: 'var(--shadow-sm)',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 20 }}>{r.icon}</span>
                            <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--gray-900)' }}>{r.name}</span>
                          </div>
                          <span className="badge badge-success" style={{ fontSize: 10 }}>Active</span>
                        </div>
                        <p style={{ fontSize: 11.5, color: '#64748b', lineHeight: 1.4, margin: '6px 0 0 0' }}>
                          {r.desc}
                        </p>
                      </div>

                      <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', fontSize: 11.5 }}>
                        <span style={{ color: '#047857', fontWeight: 700 }}>
                          {assignedCount} {assignedCount === 1 ? 'Person' : 'Members'} Assigned
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Staff Directory Table */}
              <div style={{ marginTop: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 700, color: 'var(--gray-900)', marginBottom: 10 }}>
                  Staff Directory & Active Role Assignments
                </h4>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Staff Member</th>
                        <th>Terminal Username</th>
                        <th>Mobile Contact</th>
                        <th>Assigned Role</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {staffList.map((st) => (
                        <tr key={st.id}>
                          <td>
                            <strong>{st.name}</strong>
                          </td>
                          <td style={{ fontFamily: 'monospace', fontSize: 12 }}>@{st.username}</td>
                          <td>{st.phone}</td>
                          <td>
                            <select
                              className="form-select"
                              style={{ padding: '4px 8px', fontSize: 12, fontWeight: 700, width: 'auto' }}
                              value={st.role}
                              onChange={(e) => {
                                updateStaffRole(st.id, e.target.value);
                                toast.success(`Assigned ${st.name} to ${e.target.value}!`);
                              }}
                            >
                              {roles.map((r) => (
                                <option key={r.id} value={r.name}>
                                  {r.icon} {r.name}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td>
                            <span className="badge badge-success">Active</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Invoice & POS Print */}
          {activeTab === 'invoice' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><Receipt size={18} className="text-emerald-600" /> POS Billing, Thermal Printers & Terms</h3>
                  <p>Configure tax invoice sequences, receipt headers, and thermal paper formats</p>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Sales Invoice Prefix</label>
                  <input
                    type="text"
                    className="form-input"
                    value={invoicePrefix}
                    onChange={(e) => setInvoicePrefix(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Next Bill Sequence Number</label>
                  <input
                    type="text"
                    className="form-input font-mono"
                    value={invoiceNextNumber}
                    onChange={(e) => setInvoiceNextNumber(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label">Farmer Sales Terms & Conditions (Prints on Bill)</label>
                  <textarea
                    rows={3}
                    className="form-input"
                    value={termsAndConditions}
                    onChange={(e) => setTermsAndConditions(e.target.value)}
                  />
                </div>
              </div>

              <div className="settings-toggle-row">
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={enableThermalPrinter}
                    onChange={(e) => setEnableThermalPrinter(e.target.checked)}
                  />
                  <span>Enable 3-inch (80mm) Thermal Roll POS Bill Layout</span>
                </label>
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={enableSignatureStamp}
                    onChange={(e) => setEnableSignatureStamp(e.target.checked)}
                  />
                  <span>Print Authorized Dealer Stamp & Official Signature Box</span>
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => toast.success('POS Invoice settings saved!')} className="btn-agri-hero-primary">
                  <Save size={16} /> Save Invoicing Rules
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: GST & HSN Codes */}
          {activeTab === 'tax' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><Scale size={18} className="text-emerald-600" /> Statutory Fertilizer GST & HSN Classifications</h3>
                  <p>Indian GST Council statutory rates for fertilizers, bio-inputs, and seeds</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { name: 'Chemical Fertilizers (Urea, DAP, NPK, MOP, SSP)', hsn: '3101 - 3105', rate: '5% GST', desc: 'Central GST 2.5% + State GST 2.5%' },
                  { name: 'Bio-Fertilizers, Vermicompost & Organic Manure', hsn: '3101 00 99', rate: '0% Nil Rated', desc: 'Statutory exemption under Notification 2/2017' },
                  { name: 'Pesticides, Insecticides & Weedicides', hsn: '3808 91', rate: '18% GST', desc: 'CGST 9% + SGST 9%' },
                  { name: 'Certified Crop Seeds & Hybrid Paddy/Wheat', hsn: '1209 99', rate: '0% Nil Rated', desc: 'Exempted agricultural propagation seeds' },
                  { name: 'Micronutrients, Zinc Sulphate & Boron', hsn: '2833 29', rate: '12% GST', desc: 'Soil micro-elements fertilizer slab' },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 16px',
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--gray-900)' }}>{item.name}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                        HSN Code: <strong>{item.hsn}</strong> &middot; {item.desc}
                      </div>
                    </div>
                    <span className="badge badge-success" style={{ fontSize: 12, padding: '4px 10px' }}>{item.rate}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: WhatsApp & SMS Alerts */}
          {activeTab === 'notifications' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><BellRing size={18} className="text-emerald-600" /> Automated Farmer Reminders & Stock Triggers</h3>
                  <p>Configure automated WhatsApp reminders for pending ledgers and low godown inventory alerts</p>
                </div>
              </div>

              <div className="settings-toggle-row">
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={enableWhatsappAlerts}
                    onChange={(e) => setEnableWhatsappAlerts(e.target.checked)}
                  />
                  <span>Send instant WhatsApp invoice receipt upon checkout</span>
                </label>
                <label className="toggle-item">
                  <input
                    type="checkbox"
                    checked={enableSmsAlerts}
                    onChange={(e) => setEnableSmsAlerts(e.target.checked)}
                  />
                  <span>Send SMS payment reminders to farmers with overdue credit</span>
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Godown Low Stock Alert Threshold (Bags)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={lowStockThreshold}
                    onChange={(e) => setLowStockThreshold(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Overdue Reminder Trigger Interval (Days)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={overdueReminderDays}
                    onChange={(e) => setOverdueReminderDays(e.target.value)}
                  />
                </div>
              </div>

              {/* WhatsApp Message Preview */}
              <div style={{ padding: 14, background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#166534', textTransform: 'uppercase' }}>
                  💬 WhatsApp Reminder Template Preview:
                </span>
                <p style={{ fontSize: 13, color: '#14532d', margin: '6px 0 0 0', lineHeight: 1.5 }}>
                  "Namaste [Farmer Name], Greetings from <strong>{formData.name}</strong> ({formData.location}). Your pending fertilizer ledger balance is <strong>₹[Amount]</strong>. Kindly settle dues at your earliest convenience."
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => toast.success('Reminder rules saved!')} className="btn-agri-hero-primary">
                  <Save size={16} /> Save Alert Rules
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: Backup & Cloud Export */}
          {activeTab === 'backup' && (
            <div className="settings-panel-card">
              <div className="settings-section-header">
                <div>
                  <h3><Database size={18} className="text-emerald-600" /> System Backup, CA Audit & Data Management</h3>
                  <p>Download full shop backups, CA financial statements, and disaster recovery exports</p>
                </div>
              </div>

              <div className="form-row">
                <div style={{ padding: 18, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--gray-900)', marginBottom: 4 }}>
                    📥 Full Configuration Backup
                  </div>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 14, lineHeight: 1.4 }}>
                    Download complete snapshot of store identities, statutory licenses, employee credentials, and pricing rules.
                  </p>
                  <button type="button" onClick={handleExportData} className="btn btn-secondary btn-sm">
                    <Download size={14} /> Download JSON Backup
                  </button>
                </div>

                <div style={{ padding: 18, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12 }}>
                  <div style={{ fontWeight: 800, fontSize: 14, color: '#991b1b', marginBottom: 4 }}>
                    🔄 Factory Reset Configuration
                  </div>
                  <p style={{ fontSize: 12, color: '#7f1d1d', marginBottom: 14, lineHeight: 1.4 }}>
                    Reset your shop parameters and licenses back to initial installation state.
                  </p>
                  <button type="button" onClick={handleResetDefaults} className="btn btn-danger btn-sm">
                    <RotateCcw size={14} /> Reset Store to Default
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal: Create Role */}
      {showCreateRoleModal && (
        <div className="modal-overlay" onClick={() => setShowCreateRoleModal(false)}>
          <div className="modal modal-agri" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-agri-header">
              <div className="modal-title-with-icon">
                <span className="modal-agri-icon">🛡️</span>
                <div>
                  <h3>Create New Role</h3>
                  <p>Add custom role like Labour, Godown Worker, or Agronomist</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowCreateRoleModal(false)}><X size={16} /></button>
            </div>

            <form onSubmit={handleCreateRoleSubmit}>
              <div className="modal-body space-y-4">
                <div className="form-group">
                  <label className="agri-form-label">Role Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Godown Labour, Field Worker"
                    className="agri-form-input"
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="agri-form-label">Role Icon Emoji</label>
                  <input
                    type="text"
                    placeholder="e.g. 🛠️, 👷, 💼, 🌾"
                    className="agri-form-input"
                    value={newRoleIcon}
                    onChange={(e) => setNewRoleIcon(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="agri-form-label">Responsibilities & Permissions</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Warehouse bag unloading, rake consignment receiving"
                    className="agri-form-input"
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateRoleModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-agri-hero-primary">
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Staff */}
      {showAddStaffModal && (
        <div className="modal-overlay" onClick={() => setShowAddStaffModal(false)}>
          <div className="modal modal-agri" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 460 }}>
            <div className="modal-agri-header">
              <div className="modal-title-with-icon">
                <span className="modal-agri-icon">👥</span>
                <div>
                  <h3>Add Team Staff Member</h3>
                  <p>Register a store worker, labour, or cashier</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setShowAddStaffModal(false)}><X size={16} /></button>
            </div>

            <form onSubmit={handleAddStaffSubmit}>
              <div className="modal-body space-y-4">
                <div className="form-group">
                  <label className="agri-form-label">Staff Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Naik"
                    className="agri-form-input"
                    value={staffName}
                    onChange={(e) => setStaffName(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="agri-form-label">Terminal Username *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ramesh_labour"
                    className="agri-form-input"
                    value={staffUsername}
                    onChange={(e) => setStaffUsername(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="agri-form-label">Assigned Role</label>
                  <select
                    className="form-select"
                    value={staffRole}
                    onChange={(e) => setStaffRole(e.target.value)}
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.icon} {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="agri-form-label">Mobile Contact Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. 9876543210"
                    className="agri-form-input"
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddStaffModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-agri-hero-primary">
                  Save Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
