# Doventra Solution - Full-Stack Enterprise Hardware Platform

A pixel-perfect, fully-featured, responsive clone of [Doventra Solution Inc.](https://doventrasolution.com/) with a complete, fully connected Node.js backend, persistent data storage, REST APIs, and an operations management portal.

---

## 🚀 Quick Start

```bash
# Start the full-stack server
npm start
# or
node server.js
```

- **Storefront**: [http://localhost:3000](http://localhost:3000)
- **Operations & Order Admin**: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 🛠️ Complete Backend Architecture & Connected APIs

The backend runs on [server.js](file:///c:/Project%20folder/solkution/server.js) using native Node.js with persistent file-backed JSON databases in `data/` and secure file storage in `uploads/`:

### 1. RFQ & Bill of Materials (BOM) System
- **`POST /api/rfq`**: Receives enterprise quote requests from both the modal and the homepage BOM section.
  - Generates tracking ID (e.g. `RFQ-2026-137057`).
  - Automatically receives and saves attached BOM files (Excel `.xlsx`, `.csv`, `.pdf`) into `uploads/`.
  - Persists data to [data/quotes.json](file:///c:/Project%20folder/solkution/data/quotes.json).
  - Assigns priority status (*"In Review"*, *"Assigned to Senior IT Procurement Specialist"*).
- **`POST /api/upload-bom`**: Standalone upload endpoint for direct BOM sheet uploads.
- **`GET /uploads/:filename`**: Secure download/view endpoint for uploaded BOM spreadsheets.

### 2. Enterprise Checkout & Order Processing
- **`POST /api/checkout`** & **`POST /api/orders`**:
  - Validates cart line items, pricing, and quantities.
  - Automatically applies free freight shipping on orders over $2,500 ($75 flat rate below).
  - Supports enterprise payment terms: **Net 30 Invoicing**, **Corporate Credit Card**, and **Wire Transfer / ACH**.
  - Captures customer details, PO Number, and shipping dock address.
  - Generates official Order ID (e.g. `ORD-2026-20748`).
  - Persists order records in [data/orders.json](file:///c:/Project%20folder/solkution/data/orders.json).
  - Clears cart and dispatches confirmation.

### 3. Real-Time Product Catalog & Predictive Search
- **`GET /api/products`**: Returns the full hardware catalog with server-side query filters (`?category=...`, `?brand=...`, `?search=...`, `?sort=price-asc|price-desc|name`).
- **`GET /api/search?q=...`**: Fuzzy search engine querying titles, manufacturer SKUs, brands, and categories.
- **`GET /search/suggest.json?q=...`**: Shopify-compatible predictive search suggestions.

### 4. Audience & Inquiries
- **`POST /api/newsletter`**: Validates and saves procurement alert subscriptions to [data/subscribers.json](file:///c:/Project%20folder/solkution/data/subscribers.json).
- **`POST /api/contact`**: Records general inquiries in [data/contacts.json](file:///c:/Project%20folder/solkution/data/contacts.json).

### 5. Operations Admin Portal
- **`GET /admin`**: Real-time management portal showing:
  - Live pipeline metrics: Total RFQs, Total Orders, Total Volume ($), Catalog SKUs, and Subscribers.
  - Complete RFQ table with customer contacts, project details, urgency, and direct links to view/download uploaded BOM sheets.
  - Complete Enterprise Orders table with PO Numbers, payment terms, item breakdown, and delivery status.
- **`GET /api/admin/overview`**: JSON metric endpoint for external dashboard integrations.

---

## 📂 Project Directory Structure

```
c:\Project folder\solkution\
├── index.html                   # Main storefront application
├── server.js                    # Full-stack Node.js server & REST API
├── package.json                 # Project configuration
├── README.md                    # Documentation
├── assets/
│   ├── css/
│   │   ├── base.css             # Theme base styles
│   │   ├── header-section.css   # Header navigation styles
│   │   ├── mega-menu.css        # Multi-column mega-menu styles
│   │   ├── overflow-list.css    # Header overflow styles
│   │   ├── compiled_styles.css  # Core compiled styles
│   │   ├── cart-drawer.css      # Slide-out cart styles
│   │   └── custom-enhancements.css # Category views, modals, toasts, checkout
│   ├── js/
│   │   ├── app.js               # Connected frontend state & API integration
│   │   └── mega-menu.js         # Offline mega-menu interactions
│   └── images/                  # All 75 downloaded SVGs, partner logos, and products
├── data/
│   ├── catalog.json             # 34 enterprise hardware products
│   ├── quotes.json              # Persistent RFQ & BOM database
│   ├── orders.json              # Persistent enterprise order database
│   └── subscribers.json         # Newsletter subscribers database
├── uploads/                     # Storage for customer-uploaded BOM spreadsheets
├── sections_dump/               # Extracted Shopify section templates
└── tools/                       # Testing & maintenance scripts
```
