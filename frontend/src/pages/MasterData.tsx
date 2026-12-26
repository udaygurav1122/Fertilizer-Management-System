import React, { useState } from 'react';

const masterSections = [
  {
    title: '📦 Product Masters',
    icon: '📦',
    color: 'emerald',
    items: [
      { name: 'Product Categories', data: ['Nitrogenous', 'Phosphatic', 'Potassic', 'Complex', 'Micronutrient', 'Organic', 'Bio'] },
      { name: 'Fertilizer Types', data: ['DAP', 'Urea', 'MOP', 'NPK', 'SSP', 'TSP', 'Zinc Sulphate', 'Organic', 'Bio Fertilizer'] },
      { name: 'Brands', data: ['IFFCO', 'NFL', 'Coromandel', 'Zuari', 'SPIC', 'IPL', 'Mangalore Chemicals', 'BioGrow', 'TNAU'] },
      { name: 'Grades', data: ['Standard', 'Grade A', 'Prilled', 'Granular', 'Monohydrate', 'A Grade'] },
      { name: 'Units', data: ['Kg', 'Gram', 'Bag (50kg)', 'Bag (45kg)', 'Bag (40kg)', 'Bag (25kg)', 'Ton', 'Litre', 'Packet (200g)'] },
    ]
  },
  {
    title: '💼 Business Masters',
    icon: '💼',
    color: 'blue',
    items: [
      { name: 'Payment Methods', data: ['Cash', 'UPI', 'Bank Transfer', 'Card', 'Cheque'] },
      { name: 'Tax / GST Rates', data: ['0%', '5%', '12%', '18%', '28%'] },
      { name: 'Customer Types', data: ['Regular', 'Premium', 'Wholesale', 'Farmer'] },
      { name: 'Supplier Types', data: ['Manufacturer', 'Distributor', 'Wholesaler', 'Agent'] },
      { name: 'Expense Categories', data: ['Transport', 'Labour', 'Warehouse', 'Electricity', 'Maintenance', 'Packaging', 'Other'] },
    ]
  },
  {
    title: '📍 Location Masters',
    icon: '📍',
    color: 'purple',
    items: [
      { name: 'States', data: ['Tamil Nadu', 'Karnataka', 'Andhra Pradesh', 'Kerala', 'Maharashtra', 'Rajasthan'] },
      { name: 'Districts', data: ['Coimbatore', 'Salem', 'Erode', 'Tirupur', 'Namakkal', 'Nilgiris', 'Dindigul'] },
      { name: 'Taluks', data: ['Coimbatore', 'Pollachi', 'Mettupalayam', 'Sulur', 'Tirupur', 'Erode', 'Salem'] },
      { name: 'Villages', data: ['Sulur', 'Pollachi', 'Kinathukadavu', 'Anaimalai', 'Udumalaipettai'] },
    ]
  },
];

const colorMap: Record<string, string> = {
  emerald: 'var(--emerald-600)',
  blue: 'var(--blue-500)',
  purple: 'var(--purple-500)',
};
const bgMap: Record<string, string> = {
  emerald: 'var(--emerald-50)',
  blue: 'var(--blue-100)',
  purple: 'var(--purple-100)',
};

const MasterData: React.FC = () => {
  const [activeSection, setActiveSection] = useState(0);
  const [activeItem, setActiveItem] = useState(0);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [newItem, setNewItem] = useState('');

  const section = masterSections[activeSection];
  const item = section?.items[activeItem];

  return (
    <div>
      <div className="page-header">
        <div><h2>🗂️ Master Data</h2><p>Configure categories, types, and reusable data for your shop</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 220px 1fr', gap: 18, minHeight: 500 }}>
        {/* Section Sidebar */}
        <div className="card">
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 13 }}>Master Sections</div>
          <div style={{ padding: '8px 0' }}>
            {masterSections.map((s, i) => (
              <button
                key={i}
                onClick={() => { setActiveSection(i); setActiveItem(0); }}
                style={{
                  width: '100%', padding: '12px 16px', textAlign: 'left', border: 'none', cursor: 'pointer',
                  background: activeSection === i ? bgMap[s.color] : 'transparent',
                  color: activeSection === i ? colorMap[s.color] : 'var(--text-primary)',
                  fontWeight: activeSection === i ? 700 : 500, fontSize: 13,
                  display: 'flex', alignItems: 'center', gap: 10, transition: 'var(--transition)',
                  borderLeft: activeSection === i ? `3px solid ${colorMap[s.color]}` : '3px solid transparent',
                  fontFamily: 'inherit',
                }}
              >
                {s.icon} {s.title.replace(/^[^\s]+ /, '')}
              </button>
            ))}
          </div>
        </div>

        {/* Item List */}
        <div className="card">
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 13 }}>{section?.title}</div>
          <div style={{ padding: '8px 0' }}>
            {section?.items.map((it, i) => (
              <button
                key={i}
                onClick={() => setActiveItem(i)}
                style={{
                  width: '100%', padding: '11px 16px', textAlign: 'left', border: 'none', cursor: 'pointer',
                  background: activeItem === i ? bgMap[section.color] : 'transparent',
                  color: activeItem === i ? colorMap[section.color] : 'var(--text-primary)',
                  fontWeight: activeItem === i ? 600 : 400, fontSize: 13,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  transition: 'var(--transition)', fontFamily: 'inherit',
                }}
              >
                <span>{it.name}</span>
                <span style={{ fontSize: 10, background: 'var(--gray-200)', borderRadius: 99, padding: '2px 6px', fontWeight: 700 }}>
                  {it.data.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="card">
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{item?.name}</div>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{item?.data.length} items</span>
          </div>
          <div style={{ padding: '16px 20px' }}>
            {/* Add new */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input
                className="form-input"
                placeholder={`Add new ${item?.name.toLowerCase()}...`}
                value={newItem}
                onChange={e => setNewItem(e.target.value)}
                style={{ flex: 1 }}
              />
              <button className="btn btn-primary" onClick={() => setNewItem('')}>+ Add</button>
            </div>

            {/* Item list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {item?.data.map((d, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '10px 14px', borderRadius: 8, border: '1.5px solid var(--border)',
                    background: editingItem === d ? 'var(--emerald-50)' : 'var(--white)',
                    transition: 'var(--transition)',
                  }}
                  onMouseEnter={e => { if (editingItem !== d) (e.currentTarget as HTMLElement).style.background = 'var(--gray-50)'; }}
                  onMouseLeave={e => { if (editingItem !== d) (e.currentTarget as HTMLElement).style.background = 'var(--white)'; }}
                >
                  {editingItem === d ? (
                    <input
                      className="form-input"
                      defaultValue={d}
                      style={{ flex: 1, marginRight: 8 }}
                      autoFocus
                    />
                  ) : (
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{d}</span>
                  )}
                  <div style={{ display: 'flex', gap: 6 }}>
                    {editingItem === d ? (
                      <>
                        <button className="btn btn-sm btn-primary" onClick={() => setEditingItem(null)}>✓ Save</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEditingItem(null)}>✕</button>
                      </>
                    ) : (
                      <>
                        <button className="btn btn-sm btn-ghost" onClick={() => setEditingItem(d)}>✏️</button>
                        <button className="btn btn-sm btn-ghost" style={{ color: 'var(--red-500)' }}>🗑️</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MasterData;
