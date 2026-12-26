import React, { useState, useRef } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  TrendingUp, 
  Package, 
  Users as UsersIcon, 
  DollarSign, 
  Copy, 
  Check, 
  Zap, 
  CornerDownLeft, 
  RefreshCw,
  Sprout
} from 'lucide-react';
import toast from 'react-hot-toast';
import { mockDashboardStats, mockCustomers, mockInventory, mockExpenses, formatCurrency } from '../data/mockData';
import { useShop } from '../context/ShopContext';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
  category?: string;
}

const QUICK_CATEGORIES = [
  {
    name: 'Sales & Revenue',
    icon: TrendingUp,
    color: '#10b981',
    queries: [
      "Give me today's business summary",
      'How much did I sell this month?',
      'What are my top selling products?',
    ]
  },
  {
    name: 'Credit & Farmers',
    icon: UsersIcon,
    color: '#f59e0b',
    queries: [
      'Which customers have pending payments?',
      'Show overdue customers',
      'Which customer owes the most?',
    ]
  },
  {
    name: 'Godown & Inventory',
    icon: Package,
    color: '#06b6d4',
    queries: [
      'Which fertilizers are low in stock?',
      'Check Urea and DAP stock levels',
      'Show inventory reorder alerts',
    ]
  },
  {
    name: 'Expenses & Tax',
    icon: DollarSign,
    color: '#8b5cf6',
    queries: [
      "Show this month's expenses",
      'How much is total collections vs dues?',
    ]
  }
];

function generateAIResponse(query: string, shopName: string): string {
  const q = query.toLowerCase();
  const s = mockDashboardStats;

  if (q.includes('today') && (q.includes('summary') || q.includes('business') || q.includes('status'))) {
    return `📊 **Today's Business Summary for ${shopName}**\n\n` +
      `• **Total Counter Sales:** ${formatCurrency(s.today_sales)}\n` +
      `• **Collections Received:** ${formatCurrency(s.today_collection)}\n` +
      `• **Net Outstanding Created:** ${formatCurrency(s.today_sales - s.today_collection)}\n` +
      `• **New Farmers Registered:** ${s.new_customers}\n` +
      `• **Critical Low Stock Alerts:** ${s.low_stock_count} products\n\n` +
      `💡 *Tip: Cash collection ratio is strong today. 3 farmer remittances are pending verification.*`;
  }

  if (q.includes('month') && (q.includes('sell') || q.includes('sale') || q.includes('turnover'))) {
    return `📈 **This Month's Sales & Revenue Trend**\n\n` +
      `• **Total Sales:** ${formatCurrency(s.month_sales)}\n` +
      `• **Stock Purchased:** ${formatCurrency(s.month_purchases)}\n` +
      `• **Estimated Gross Margin:** ~14.8%\n\n` +
      `🚀 *Performance is up by 15.4% compared to the previous month, driven primarily by DAP and NPK sowing demand.*`;
  }

  if (q.includes('outstanding') || (q.includes('how much') && q.includes('owe')) || q.includes('dues')) {
    const overdueCount = mockCustomers.filter(c => c.overdue > 0).length;
    return `💰 **Credit & Outstanding Balances Summary**\n\n` +
      `• **Total Ledger Outstanding:** ${formatCurrency(s.total_outstanding)}\n` +
      `• **Overdue (>30 Days):** ${formatCurrency(s.overdue_amount)}\n` +
      `• **Farmers with Overdue:** ${overdueCount} accounts\n\n` +
      `⚠️ *Action Recommended: Send WhatsApp reminders to farmers with credit exceeding their credit limit.*`;
  }

  if (q.includes('pending') || (q.includes('customer') && q.includes('payment'))) {
    const pending = mockCustomers.filter(c => c.outstanding > 0);
    return `👥 **Farmers with Pending Credit Ledgers**\n\n` +
      pending.map(c => `• **${c.name}** (${c.village}): ${formatCurrency(c.outstanding)}${c.overdue > 0 ? ` — 🔴 Overdue: ${formatCurrency(c.overdue)}` : ' — 🟢 Within term'}`).join('\n') +
      `\n\n**Total Pending:** ${formatCurrency(pending.reduce((a, c) => a + c.outstanding, 0))}`;
  }

  if (q.includes('low') || q.includes('stock') || q.includes('urea') || q.includes('dap') || q.includes('inventory')) {
    const low = mockInventory.filter(i => i.status !== 'in_stock');
    return `📋 **Godown Inventory & Stock Status**\n\n` +
      low.map(i => `• **${i.product.name}**: ${i.available_stock} ${i.product.unit.split(' ')[0]} in godown (Safety Minimum: ${i.min_stock}) — ${i.status === 'out_of_stock' ? '🔴 **OUT OF STOCK**' : '🟡 **REORDER LEVEL**'}`).join('\n') +
      `\n\n📦 *Suggested Order: Contact IFFCO or KRIBHCO distributors to book 200 bags of SSP and Zinc Sulphate.*`;
  }

  if (q.includes('overdue')) {
    const overdue = mockCustomers.filter(c => c.overdue > 0);
    return `⚠️ **Critical Overdue Farmer Receivables**\n\n` +
      overdue.map(c => `• **${c.name}** (${c.mobile}): ${formatCurrency(c.overdue)} overdue since 30+ days`).join('\n') +
      `\n\n**Total Critical Overdue:** ${formatCurrency(overdue.reduce((a, c) => a + c.overdue, 0))}\n\n` +
      `📱 *You can use the 'Messages' tab to send 1-click SMS & WhatsApp payment reminder links.*`;
  }

  if (q.includes('expense') || q.includes('cost')) {
    const totalExpense = mockExpenses.reduce((a, e) => a + e.amount, 0);
    return `💸 **Monthly Operating Expenses Overview**\n\n` +
      mockExpenses.map(e => `• **${e.category}**: ${formatCurrency(e.amount)} (${e.description})`).join('\n') +
      `\n\n**Total Shop Expenses:** ${formatCurrency(totalExpense)}\n` +
      `📊 *Operating expenses account for approximately 4.2% of total inward sales revenue.*`;
  }

  if (q.includes('top') && (q.includes('product') || q.includes('sell') || q.includes('item'))) {
    return `🏆 **Top Performing Fertilizer Brands (Current Kharif Season)**\n\n` +
      `1. **DAP (Di-Ammonium Phosphate 18:46:0)** — 320 bags (${formatCurrency(464000)})\n` +
      `2. **Neem Coated Urea (46% N)** — 280 bags (${formatCurrency(187600)})\n` +
      `3. **NPK 10:26:26 Gromor** — 150 bags (${formatCurrency(247500)})\n` +
      `4. **MOP (Muriate of Potash 60% K2O)** — 95 bags (${formatCurrency(123500)})\n` +
      `5. **NPK 20:20:0:13 Ammonium Phosphate** — 80 bags (${formatCurrency(136000)})\n\n` +
      `🌟 *DAP generated the highest volume and counter footfall this week.*`;
  }

  if (q.includes('most') && (q.includes('owe') || q.includes('highest'))) {
    const top = [...mockCustomers].sort((a, b) => b.outstanding - a.outstanding)[0];
    return `💰 **Farmer with Highest Outstanding Balance**\n\n` +
      `• **Name:** ${top.name} (${top.village})\n` +
      `• **Total Outstanding:** ${formatCurrency(top.outstanding)}\n` +
      `• **Overdue Component:** ${formatCurrency(top.overdue)}\n` +
      `• **Contact Mobile:** ${top.mobile}\n` +
      `• **Assigned Credit Limit:** ${formatCurrency(top.credit_limit)}\n\n` +
      `⚡ *Would you like me to generate a personalized payment reminder note for ${top.name}?*`;
  }

  return `🤖 **AgriBot Business Insights Ready**\n\n` +
    `I can analyze any metric for **${shopName}**:\n` +
    `• **Sales Analytics:** Today, weekly, monthly, and seasonal comparison\n` +
    `• **Farmer Ledgers:** Outstandings, overdue credit, and repayment velocity\n` +
    `• **Godown Stock:** Safety margins, batch lot expiry, and reorder alerts\n` +
    `• **Expenses & P&L:** Inward freight, labour wages, and GST tax liability\n\n` +
    `💡 *Try clicking any of the Quick Questions on the right or type a custom inquiry below!*`;
}

const AIAssistant: React.FC = () => {
  const { shop } = useShop();
  const now = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `🌱 **Namaste! I am your AI Business Copilot for ${shop.name || 'FertilizerPro'}.**\n\nI continuously monitor your live pos billing, godown fertilizer batches, farmer outstandings, and dealer purchases.\n\nAsk me anything about your shop's operations or pick a quick question to begin!`,
      time: now(),
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const sendMessage = (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Msg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      time: now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    setTimeout(() => {
      const reply = generateAIResponse(text, shop.name);
      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: reply,
          time: now(),
        }
      ]);
      setLoading(false);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 120);
    }, 700);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Response copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        content: `🌱 **Chat cleared.** I'm ready to answer any questions regarding sales, inventory, or farmer accounts.`,
        time: now(),
      }
    ]);
    toast('Chat reset successfully', { icon: '🔄' });
  };

  return (
    <div className="ai-page-wrapper">
      {/* Radiant Agricultural Hero Banner with Fertilizer Glow */}
      <div className="ai-hero-banner">
        <div className="ai-hero-left">
          <div className="ai-hero-badge">
            <span className="ai-sparkle-dot">✨</span>
            <span>Intelligent Agronomy & ERP Assistant</span>
            <span className="ai-online-ping" />
          </div>
          <h1 className="ai-hero-title">Fertilizer Pro AI Assistant</h1>
          <p className="ai-hero-desc">
            Natural language business intelligence powered by your real-time sales, inventory, and farmer credit ledger.
          </p>
        </div>

        <div className="ai-hero-metrics">
          <div className="ai-hero-metric-chip">
            <span className="metric-chip-label">Today's Sales</span>
            <strong className="metric-chip-val">{formatCurrency(mockDashboardStats.today_sales)}</strong>
          </div>
          <div className="ai-hero-metric-chip">
            <span className="metric-chip-label">Overdue Dues</span>
            <strong className="metric-chip-val val-warn">{formatCurrency(mockDashboardStats.overdue_amount)}</strong>
          </div>
          <button className="btn-ai-reset" onClick={handleClearChat} title="Clear Chat History">
            <RefreshCw size={15} />
            <span>Reset</span>
          </button>
        </div>

        {/* Decorative Watermark Plant */}
        <div className="ai-banner-watermark">
          <div className="ai-sprout-sway">🌱</div>
        </div>
      </div>

      {/* Main Dual-Panel Workspace */}
      <div className="ai-workspace-grid">
        {/* Chat Window Container */}
        <div className="ai-chat-card">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-bot-avatar-group">
              <div className="ai-bot-avatar">
                <Bot size={20} />
                <span className="ai-avatar-pulse-ring" />
              </div>
              <div>
                <div className="ai-bot-name">
                  AgriBot Intelligence
                  <span className="ai-active-pill">● Active</span>
                </div>
                <div className="ai-bot-sub">Connected to {shop.name} live SQLite database</div>
              </div>
            </div>

            <div className="ai-header-chips">
              <span className="ai-tag-chip">⚡ Real-time POS</span>
              <span className="ai-tag-chip">🌾 GST 5% Ready</span>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="ai-messages-scroller">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`ai-msg-row ${isUser ? 'user-row' : 'assistant-row'}`}>
                  {!isUser && (
                    <div className="ai-msg-avatar assistant-avatar">
                      <Bot size={16} />
                    </div>
                  )}

                  <div className={`ai-msg-bubble-container ${isUser ? 'user-bubble-container' : 'assistant-bubble-container'}`}>
                    <div className={`ai-msg-bubble ${isUser ? 'user-bubble' : 'assistant-bubble'}`}>
                      <div className="ai-msg-content">{msg.content}</div>
                      
                      {!isUser && (
                        <div className="ai-bubble-toolbar">
                          <button 
                            className="bubble-action-btn" 
                            onClick={() => handleCopy(msg.id, msg.content)}
                            title="Copy reply"
                          >
                            {copiedId === msg.id ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>

                    <span className="ai-msg-time">{msg.time}</span>
                  </div>

                  {isUser && (
                    <div className="ai-msg-avatar user-avatar">
                      <span>👤</span>
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="ai-msg-row assistant-row">
                <div className="ai-msg-avatar assistant-avatar">
                  <Bot size={16} />
                </div>
                <div className="ai-msg-bubble assistant-bubble loading-bubble">
                  <div className="typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="typing-text">Querying store ledgers and calculating metrics...</span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Floating Suggestions */}
          <div className="ai-floating-suggestions">
            <span className="suggestions-label">💡 Suggested:</span>
            {[
              "Today's summary",
              "Which fertilizers low in stock?",
              "Overdue farmers",
              "Top selling products",
            ].map((q, idx) => (
              <button
                key={idx}
                type="button"
                className="ai-suggestion-chip"
                onClick={() => sendMessage(q)}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="ai-input-dock">
            <div className="ai-input-wrap">
              <textarea
                className="ai-textarea"
                placeholder="Ask anything about sales, pending payments, stock, or expenses... (Press Enter to send)"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={loading}
              />
              <button
                type="button"
                className="ai-send-btn"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || loading}
                title="Send Message (Enter)"
              >
                <Send size={16} />
              </button>
            </div>
            <div className="ai-input-footer-hint">
              <span>Press <strong>Enter ↵</strong> to ask &middot; <strong>Shift + Enter</strong> for new line</span>
            </div>
          </div>
        </div>

        {/* Right Insights & Prompts Panel */}
        <div className="ai-sidebar-panel">
          {/* Quick Prompt Categories Accordion/Cards */}
          <div className="ai-prompts-card">
            <div className="panel-card-header">
              <Sparkles size={16} className="text-emerald-500" />
              <h3>Explore Business Queries</h3>
            </div>
            <div className="panel-card-body">
              {QUICK_CATEGORIES.map((cat, idx) => {
                const IconComponent = cat.icon;
                return (
                  <div key={idx} className="category-group">
                    <div className="category-header">
                      <span className="category-icon" style={{ color: cat.color }}>
                        <IconComponent size={15} />
                      </span>
                      <span className="category-name">{cat.name}</span>
                    </div>
                    <div className="category-queries">
                      {cat.queries.map((query, qIdx) => (
                        <button
                          key={qIdx}
                          type="button"
                          className="query-button"
                          onClick={() => sendMessage(query)}
                        >
                          <span>{query}</span>
                          <CornerDownLeft size={12} className="query-arrow" />
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Real-time Business Health Card with Gradient Accents */}
          <div className="ai-kpi-card">
            <div className="panel-card-header">
              <Zap size={16} className="text-amber-500" />
              <h3>Shop Health Snapshot</h3>
            </div>
            <div className="kpi-list">
              <div className="kpi-item">
                <span className="kpi-name">Today Sales</span>
                <strong className="kpi-value text-emerald-600">{formatCurrency(mockDashboardStats.today_sales)}</strong>
              </div>
              <div className="kpi-item">
                <span className="kpi-name">Collections</span>
                <strong className="kpi-value text-blue-600">{formatCurrency(mockDashboardStats.today_collection)}</strong>
              </div>
              <div className="kpi-item">
                <span className="kpi-name">Outstanding</span>
                <strong className="kpi-value text-amber-600">{formatCurrency(mockDashboardStats.total_outstanding)}</strong>
              </div>
              <div className="kpi-item">
                <span className="kpi-name">Low Stock Bags</span>
                <strong className="kpi-value text-red-600">{mockDashboardStats.low_stock_count} items</strong>
              </div>
            </div>

            <div className="kpi-agri-tip">
              <Sprout size={16} className="text-emerald-500" />
              <p>
                <strong>Agronomy Tip:</strong> High DAP demand detected. Ensure stocking of Potash (MOP) as secondary application.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
