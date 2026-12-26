# 🌱 FertilizerPro - Multi-Shop Fertilizer Management System

A high-performance, modern web application and management system built for fertilizer retail shops and agro-chemical dealerships. Engineered to scale as a multi-shop SaaS platform where multiple stores run independently with isolated inventories, sales, ledgers, and financial analytics.

---

## 🚀 Key Features

### 1. 📊 Executive Dashboard
- Daily, weekly, monthly, and year-to-date sales and purchase snapshots.
- Real-time receivables, overdue collection alerts, and cash-flow gauges.
- Inventory health monitoring with low stock & near-expiry warnings.
- Quick action links for billing, stock-in, farmer payment collection, and expense logging.

### 2. 🤖 AI Assistant (Fertilizer Copilot)
- Real-time business insights & predictive analytics.
- Instant natural language querying for:
  - *"How much did I sell this month?"*
  - *"Which farmers have overdue payments?"*
  - *"Which fertilizers are running low in stock?"*
  - *"Give me today's business financial summary."*
- Connects directly to live shop inventory and customer records.

### 3. 📦 Products & Inventory Management
- Full catalog covering Chemical (DAP, Urea, MOP, SSP), Complexes (NPK 10:26:26, 20:20:20), Micronutrients (Zinc Sulphate, Boron), and Organic/Bio fertilizers.
- Mandatory statutory batch number tracking, manufacturing dates, and expiry dates.
- GST slabs (0% for bio/organic, 5% for chemical, 12% for micronutrients).
- Minimum stock safety levels and automated reorder alerts.

### 4. 👨‍🌾 Farmers & Customers Ledger
- Customer profiles with Village, Taluk, and District tracking.
- Credit limits, running ledger balances, and payment terms.
- Overdue tracking with color-coded risk indicators.
- Farmer payment history with automated SMS/WhatsApp reminder triggers.

### 5. 🧾 Sales, Billing & Invoicing
- Multi-item POS invoice generator with instant subtotal, GST (CGST/SGST), and discount calculation.
- Auto-deducts inventory in real time.
- Supports Cash, UPI, Cheque, Bank Transfer, and Credit (Udhaar).
- Instant invoice printing preview (A4 & Thermal 3-inch roll).

### 6. 🛒 Supplier Purchases & Procurement
- Record inward shipments from manufacturers (IFFCO, NFL, Coromandel, etc.).
- Auto-increments warehouse stock and updates purchase ledgers.
- Supplier accounts payable tracking.

### 7. 💰 Payments & Double-Entry Ledger
- Record farmer payments and supplier remittances.
- Filter by payment mode: UPI, Cash, Bank Transfer, Cheque.
- Automatic adjustment against unpaid customer invoices.

### 8. 💸 Shop Expenses Tracking
- Log operational expenditures: Transport & Freight, Godown Maintenance, Electricity, Salaries, and Packing.
- Expense breakdown analytics for profit & loss calculations.

### 9. 📈 Reports & CA Audit Export
- 18+ comprehensive business reports:
  - Sales by Product & Category
  - Day Book & Cash Ledger
  - GST GSTR-1 & GSTR-3B summary reports
  - Customer Ageing & Overdue Ledger
  - Profit & Loss Statement
- 1-click CA Audit export and backup snapshot generation.

### 10. 🗂️ Master Data & Settings
- Customizable Product Categories, Fertilizer Types, Brands, and Packaging Units.
- Statutory agricultural license management (Form A2 fertilizer license, pesticide license).
- Invoice prefix configuration, default terms and conditions, and user access roles.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Routing**: React Router DOM (v7)
- **Styling**: Modern Custom CSS Design System with dark mode glassmorphism and Tailwind-compatible utility classes
- **Icons & Notifications**: Lucide React + React Hot Toast
- **Data Layer**: Axios API client with automatic fallback for high reliability

### Backend
- **Framework**: Django 5.2 (Python 3.11)
- **Database**: SQLite (Ready to use, zero configuration needed)
- **API Architecture**: **Serializer-Free REST API** (using Django `JsonResponse` and model `to_dict()` methods for high performance and lightweight execution)
- **CORS**: `django-cors-headers` enabled for seamless cross-origin development

---

## ⚡ Running the Project

### 1. Backend (Django)

From the project root:
```bash
# Run server using the virtual environment
.\venv\Scripts\python.exe manage.py runserver 8000
```
Backend API will be available at: `http://127.0.0.1:8000/api/`

Endpoints include:
- `GET /api/dashboard/stats/`
- `GET /api/products/`
- `GET /api/customers/`
- `GET /api/suppliers/`
- `GET /api/sales/`
- `GET /api/purchases/`
- `GET /api/payments/`
- `GET /api/expenses/`
- `GET /api/transactions/`
- `GET /api/master-data/`
- `POST /api/ai/query/`

### 2. Frontend (React + Vite)

In a separate terminal:
```bash
cd frontend
npm run dev
```
Open your browser at: `http://localhost:5173/`
