import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '../data/mockData';
import { api } from '../services/api';
import { useShop } from '../context/ShopContext';

const ComposeModal = ({ customers, onClose, onSaved }: { customers: any[]; onClose: () => void; onSaved: () => void }) => {
  const { shop } = useShop();
  const [preview, setPreview] = useState(false);
  const [customerId, setCustomerId] = useState(customers[0]?.id ? String(customers[0].id) : '');
  const [messageType, setMessageType] = useState('WhatsApp');
  const [subject, setSubject] = useState('Payment Reminder');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);

  const customer = customers.find(c => String(c.id) === customerId) || customers[0];

  const handleSend = async () => {
    if (!customerId) {
      toast.error('Please select a customer');
      return;
    }
    setSaving(true);
    try {
      await api.createMessage({
        customer_id: Number(customerId),
        message_type: messageType,
        subject,
        body: body || `Dear ${customer?.name || 'Customer'}, please clear your outstanding balance.`,
        amount: customer?.outstanding || 0,
        status: 'sent',
      });
      toast.success('Message saved to database');
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to send message');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-md" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Send Payment Reminder</h3>
          <button className="btn btn-ghost btn-icon" onClick={onClose}>x</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Customer *</label>
            <select className="form-select" value={customerId} onChange={e => setCustomerId(e.target.value)}>
              {customers.length === 0 && <option value="">No customers available</option>}
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} — Outstanding: {formatCurrency(c.outstanding)}</option>
              ))}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Message Type</label>
              <select className="form-select" value={messageType} onChange={e => setMessageType(e.target.value)}>
                <option value="WhatsApp">WhatsApp</option>
                <option value="SMS">SMS</option>
                <option value="Email">Email</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Related Invoice</label>
              <select className="form-select">
                <option value="">None</option>
                <option>INV-1025 — Rs. 25,000</option>
                <option>INV-1023 — Rs. 85,000</option>
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Subject</label>
            <input className="form-input" value={subject} onChange={e => setSubject(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <button
              onClick={() => setPreview(false)}
              style={{
                borderRadius: 8, padding: '7px 14px', border: '1px solid',
                borderColor: !preview ? '#059669' : 'var(--border)',
                background: !preview ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
                color: !preview ? '#fff' : 'var(--text-secondary)',
                fontWeight: 600, cursor: 'pointer', fontSize: 12
              }}>
              Edit
            </button>
            <button
              onClick={() => setPreview(true)}
              style={{
                borderRadius: 8, padding: '7px 14px', border: '1px solid',
                borderColor: preview ? '#059669' : 'var(--border)',
                background: preview ? 'linear-gradient(135deg, #059669 0%, #10b981 100%)' : 'var(--white)',
                color: preview ? '#fff' : 'var(--text-secondary)',
                fontWeight: 600, cursor: 'pointer', fontSize: 12
              }}>
              Preview
            </button>
          </div>

          {!preview ? (
            <div className="form-group">
              <label className="form-label">Message Body</label>
              <textarea className="form-textarea" rows={7} value={body} onChange={e => setBody(e.target.value)} placeholder={`Dear ${customer?.name || 'Customer'},\n\nThis is a gentle reminder regarding your outstanding balance.\n\nBest regards,\n${shop.name}`} />
            </div>
          ) : (
            <div style={{ background: 'var(--gray-50)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 10, color: 'var(--text-secondary)', fontSize: 12, textTransform: 'uppercase' }}>Message Preview</div>
              <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 14 }}>To: {customer?.name || 'Customer'} ({customer?.email || customer?.mobile || '—'})</div>
              <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13, color: 'var(--emerald-600)' }}>Subject: {subject}</div>
              <div style={{ fontSize: 13, lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                {body || `Dear ${customer?.name || 'Customer'},\n\nThis is a gentle reminder regarding your outstanding balance of ${formatCurrency(customer?.outstanding || 0)}.\n\nBest regards,\n${shop.name}`}
              </div>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSend} disabled={saving}>{saving ? 'Sending...' : 'Send Message'}</button>
        </div>
      </div>
    </div>
  );
};

const ROWS_OPTIONS = [5, 10, 25, 50];

const Messages: React.FC = () => {
  const [messages, setMessages] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [showCompose, setShowCompose] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadData = useCallback(async () => {
    try {
      const [msgList, custList] = await Promise.all([
        api.getMessages(),
        api.getCustomers(),
      ]);
      setMessages(msgList);
      setCustomers(custList);
    } catch (err) {
      console.error('Failed to load messages:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const types = ['All', 'WhatsApp', 'SMS', 'Email'];

  const filtered = messages.filter(m => {
    const custName = m.customer_name || m.customer?.name || '';
    const matchType = filterType === 'All' || m.message_type === filterType;
    const matchSearch = custName.toLowerCase().includes(search.toLowerCase()) ||
      (m.subject || '').toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const messageTypeConfig: Record<string, { color: string; icon: string }> = {
    'Payment Due': { color: 'badge-warning', icon: '⏰' },
    'Overdue': { color: 'badge-danger', icon: '⚠️' },
    'Payment Confirmation': { color: 'badge-success', icon: '✅' },
    'Product Availability': { color: 'badge-info', icon: '📦' },
  };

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
          <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>Messages & Reminders</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', margin: '2px 0 0' }}>Customer communication center &middot; {totalCount} messages</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCompose(true)} id="compose-msg-btn" style={{ flexShrink: 0 }}>
          Compose Message
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        {[
          { label: 'Total Sent', value: messages.filter(m => m.status === 'sent').length, icon: 'ok', color: 'emerald' },
          { label: 'Pending', value: messages.filter(m => m.status === 'pending').length, icon: 'time', color: 'amber' },
          { label: 'WhatsApp', value: messages.filter(m => m.message_type === 'WhatsApp').length, icon: 'cart', color: 'blue' },
          { label: 'Customers Reminded', value: new Set(messages.map(m => m.customer_id ?? m.customer?.id)).size, icon: 'box', color: 'purple' },
        ].map(s => (
          <div key={s.label} className={`stat-card ${s.color}`}>
            <div className={`stat-icon ${s.color}`}>{s.icon}</div>
            <div className="stat-info"><div className="stat-label">{s.label}</div><div className="stat-value">{s.value}</div></div>
          </div>
        ))}
      </div>

      {/* Quick Send Panel */}
      <div className="card" style={{ marginBottom: 20, borderRadius: 14 }}>
        <div className="card-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
          <div className="card-title">Quick Reminder — Overdue Customers</div>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {customers.filter(c => Number(c.overdue || 0) > 0).map(c => (
              <div key={c.id} style={{ background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)', border: '1px solid #fca5a5', borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className={`avatar avatar-sm ${getAvatarColor(c.id)}`}>{getInitials(c.name)}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--red-500)', fontWeight: 700 }}>Overdue: {formatCurrency(c.overdue)}</div>
                </div>
                <button className="btn btn-sm btn-danger" style={{ marginLeft: 6, padding: '4px 10px' }} onClick={() => setShowCompose(true)}>Remind</button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: '14px 16px', marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
          <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14, color: 'var(--gray-400)', pointerEvents: 'none' }}>Search</span>
          <input
            style={{ width: '100%', padding: '8px 12px 8px 62px', borderRadius: 10, border: '1.5px solid var(--border)', fontSize: 13, fontFamily: 'inherit', outline: 'none', background: 'var(--white)' }}
            placeholder="Search messages by customer or subject..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            id="message-search"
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
                {['S.No', 'Customer', 'Type', 'Subject', 'Invoice', 'Amount', 'Sent Date', 'Status', 'Actions'].map(col => (
                  <th key={col} style={th}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: '40px 14px', color: 'var(--text-secondary)' }}>No messages found</td></tr>
              ) : paginated.map((m, idx) => {
                const cfg = messageTypeConfig[m.message_type] || { color: 'badge-gray', icon: '📝' };
                return (
                  <tr key={m.id} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'var(--emerald-50)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = ''}>
                    <td style={{ padding: '11px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{(page - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className={`avatar avatar-sm ${getAvatarColor(m.customer_id ?? m.customer?.id ?? m.id)}`}>{getInitials(m.customer_name || m.customer?.name || 'C')}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 13 }}>{m.customer_name || m.customer?.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{m.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '11px 14px' }}><span className={`badge ${cfg.color}`}>{m.message_type}</span></td>
                    <td style={{ padding: '11px 14px', fontSize: 13, fontWeight: 500 }}>{m.subject}</td>
                    <td style={{ padding: '11px 14px', fontSize: 12, color: 'var(--emerald-700)', fontFamily: 'monospace', fontWeight: 600 }}>{m.related_invoice || '—'}</td>
                    <td style={{ padding: '11px 14px', fontWeight: 600, fontSize: 13 }}>{m.amount ? formatCurrency(m.amount) : '—'}</td>
                    <td style={{ padding: '11px 14px', fontSize: 12 }}>{formatDate(m.sent_date)}</td>
                    <td style={{ padding: '11px 14px' }}>
                      <span className={`badge ${m.status === 'sent' ? 'badge-success' : m.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {m.status === 'sent' ? '✓ Sent' : m.status === 'pending' ? '⏳ Pending' : '✕ Failed'}
                      </span>
                    </td>
                    <td style={{ padding: '11px 14px' }}>
                      <button className="btn btn-sm btn-emerald-outline" style={{ padding: '5px 9px', borderRadius: 8 }} onClick={() => setShowCompose(true)}>Resend</button>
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

      {showCompose && <ComposeModal customers={customers} onClose={() => setShowCompose(false)} onSaved={loadData} />}
    </div>
  );
};

export default Messages;
