const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');
const mailer = require('./mailer.js');

// Load bundled data directly so Vercel includes them in the serverless bundle
let memoryCatalog = [];
try { memoryCatalog = JSON.parse(JSON.stringify(require('../data/catalog.json'))); } catch (e) { memoryCatalog = []; }

let memoryQuotes = [];
try { memoryQuotes = JSON.parse(JSON.stringify(require('../data/quotes.json'))); } catch (e) { memoryQuotes = []; }

let memoryOrders = [];
try { memoryOrders = JSON.parse(JSON.stringify(require('../data/orders.json'))); } catch (e) { memoryOrders = []; }

let memorySubscribers = [];
try { memorySubscribers = JSON.parse(JSON.stringify(require('../data/subscribers.json'))); } catch (e) { memorySubscribers = []; }

let memoryContacts = [];

// Fallback disk helpers for write persistence if allowed
function persistJson(filename, data) {
  try {
    const diskPath = path.join(__dirname, '..', 'data', filename);
    fs.writeFileSync(diskPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    try {
      const tmpPath = path.join('/tmp', filename);
      fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    } catch (e2) { }
  }
}

// In-memory cart store per session / IP
const activeCarts = new Map();
const adminSessions = new Map();
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'doventra2026';

function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

function parseCookies(req) {
  const list = {};
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return list;
  cookieHeader.split(';').forEach(cookie => {
    let [name, ...rest] = cookie.split('=');
    name = name?.trim();
    if (!name) return;
    const value = rest.join('=').trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

function verifyAdminSession(req) {
  const authHeader = req.headers['authorization'] || req.headers['x-admin-token'];
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (adminSessions.has(token) && adminSessions.get(token) > Date.now()) {
      return true;
    }
  }
  const cookies = parseCookies(req);
  const sessionToken = cookies['doventra_admin_session'];
  if (sessionToken && adminSessions.has(sessionToken)) {
    if (adminSessions.get(sessionToken) > Date.now()) {
      return true;
    } else {
      adminSessions.delete(sessionToken);
    }
  }
  return false;
}

function getClientCart(req) {
  const ip = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'default-session';
  if (!activeCarts.has(ip)) {
    activeCarts.set(ip, { items: [], item_count: 0, total_price: 0 });
  }
  return { ip, cart: activeCarts.get(ip) };
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 50 * 1024 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      const contentType = req.headers['content-type'] || '';
      if (contentType.includes('application/json')) {
        try { resolve(body ? JSON.parse(body) : {}); } catch (e) { resolve({}); }
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(body);
        const obj = {};
        for (const [key, val] of params.entries()) obj[key] = val;
        resolve(obj);
      } else {
        resolve(body);
      }
    });
    req.on('error', reject);
  });
}

function parseCsv(csvText) {
  const lines = [];
  let row = [];
  let inQuotes = false;
  let current = '';
  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];
    if (char === '"') {
      if (inQuotes && next === '"') { current += '"'; i++; } else { inQuotes = !inQuotes; }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim()); current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && next === '\n') i++;
      row.push(current.trim());
      if (row.some(c => c !== '')) lines.push(row);
      row = []; current = '';
    } else { current += char; }
  }
  if (current || row.length > 0) {
    row.push(current.trim());
    if (row.some(c => c !== '')) lines.push(row);
  }
  return lines;
}

function productsToCsv(products) {
  const headers = ['id', 'sku', 'brand', 'title', 'category', 'subcategory', 'price', 'comparePrice', 'stock', 'inventory', 'specs', 'image'];
  const rows = [headers.join(',')];
  products.forEach(p => {
    const values = headers.map(h => {
      let val = p[h] !== undefined && p[h] !== null ? String(p[h]) : '';
      if (val.includes(',') || val.includes('"') || val.includes('\n')) val = `"${val.replace(/"/g, '""')}"`;
      return val;
    });
    rows.push(values.join(','));
  });
  return rows.join('\r\n');
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token'
  });
  res.end(JSON.stringify(data));
}

// Admin login page HTML
function getAdminLoginHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Admin Login | DoventraSolution Operations</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" type="image/svg+xml" href="/branding/favicon.svg">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: #0F172A; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .login-card { background: #FFFFFF; border-radius: 14px; width: 100%; max-width: 420px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.4); }
    .login-header { background: #353FA3; padding: 32px 24px; text-align: center; color: #FFFFFF; }
    .login-header img { height: 44px; margin-bottom: 14px; display: block; margin-left: auto; margin-right: auto; }
    .login-header h1 { font-size: 19px; font-weight: 700; }
    .login-header p { font-size: 13px; color: #C7D2FE; margin-top: 6px; }
    .login-body { padding: 32px 28px; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; color: #1E293B; margin-bottom: 8px; }
    .form-group input { width: 100%; padding: 12px 14px; border: 1.5px solid #CBD5E1; border-radius: 8px; font-size: 15px; outline: none; transition: border-color 0.2s, box-shadow 0.2s; }
    .form-group input:focus { border-color: #353FA3; box-shadow: 0 0 0 3px rgba(53, 63, 163, 0.15); }
    .login-btn { width: 100%; padding: 13px; background: #353FA3; color: #FFFFFF; border: none; border-radius: 8px; font-size: 15px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
    .login-btn:hover { background: #28328C; }
    .error-msg { background: #FEE2E2; border: 1px solid #F87171; color: #991B1B; padding: 10px 14px; border-radius: 6px; font-size: 13px; margin-bottom: 18px; display: none; }
    .back-link { text-align: center; margin-top: 20px; }
    .back-link a { color: #64748B; font-size: 13px; text-decoration: none; font-weight: 500; }
    .back-link a:hover { color: #353FA3; }
  </style>
</head>
<body>
  <div class="login-card">
    <div class="login-header">
      <img src="/branding/logo-dark.svg" alt="DoventraSolution">
      <h1>Operations &amp; Catalog Admin</h1>
      <p>Secure Enterprise Management Portal</p>
    </div>
    <div class="login-body">
      <div id="error-box" class="error-msg"></div>
      <form id="admin-login-form" onsubmit="handleAdminLogin(event)">
        <div class="form-group">
          <label>Master Administrative Password</label>
          <input type="password" id="admin-password" required placeholder="Enter password (default: doventra2026)" autocomplete="current-password">
        </div>
        <button type="submit" class="login-btn" id="login-btn">Sign In to Admin Portal</button>
      </form>
      <div class="back-link">
        <a href="/">&larr; Return to Storefront</a>
      </div>
    </div>
  </div>
  <script>
    async function handleAdminLogin(e) {
      e.preventDefault();
      const errBox = document.getElementById('error-box');
      const btn = document.getElementById('login-btn');
      const pass = document.getElementById('admin-password').value;
      errBox.style.display = 'none';
      btn.innerText = 'Verifying...';
      btn.disabled = true;
      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: pass })
        });
        const data = await res.json();
        if (data.success) {
          window.location.reload();
        } else {
          errBox.innerText = data.message || 'Invalid password.';
          errBox.style.display = 'block';
          btn.innerText = 'Sign In to Admin Portal';
          btn.disabled = false;
        }
      } catch (err) {
        errBox.innerText = 'Network error. Please try again.';
        errBox.style.display = 'block';
        btn.innerText = 'Sign In to Admin Portal';
        btn.disabled = false;
      }
    }
  </script>
</body>
</html>`;
}

// Admin dashboard HTML
function getAdminDashboardHtml(products, quotes, orders, subscribers) {
  const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalInventoryVal = products.reduce((sum, p) => sum + ((p.price || 0) * (p.inventory || 0)), 0);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Doventra Solution - Enterprise Operations Admin</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background: #f3f4f6; color: #111827; margin: 0; padding: 0; }
    .header { background: #0D35A5; color: #fff; padding: 18px 32px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .header-links { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
    .header a { color: #e0e7ff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 8px 16px; border: 1px solid rgba(255,255,255,0.3); border-radius: 6px; transition: background 0.2s; }
    .header a:hover { background: rgba(255,255,255,0.1); }
    .container { max-width: 1440px; margin: 28px auto; padding: 0 24px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 18px; margin-bottom: 28px; }
    .metric-card { background: #fff; border-radius: 10px; padding: 22px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .metric-title { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.05em; }
    .metric-val { font-size: 26px; font-weight: 800; color: #0D35A5; }
    .card { background: #fff; border-radius: 10px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.05); margin-bottom: 28px; overflow: hidden; }
    .card-header { padding: 18px 24px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .card-title { font-size: 16px; font-weight: 700; color: #111827; margin: 0; }
    .card-actions { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
    .btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid transparent; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; }
    .btn-primary { background: #0D35A5; color: #fff; }
    .btn-primary:hover { background: #082470; }
    .btn-secondary { background: #fff; border-color: #d1d5db; color: #374151; }
    .btn-secondary:hover { background: #f9fafb; }
    .btn-success { background: #10B981; color: #fff; }
    .btn-danger { background: #EF4444; color: #fff; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
    th { background: #f9fafb; color: #4b5563; font-weight: 600; padding: 12px 18px; border-bottom: 1px solid #e5e7eb; }
    td { padding: 14px 18px; border-bottom: 1px solid #f3f4f6; color: #374151; vertical-align: middle; }
    tr:hover td { background: #fafafa; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .badge-review { background: #fef3c7; color: #92400e; }
    .badge-success { background: #d1fae5; color: #065f46; }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 9999; display: none; align-items: center; justify-content: center; }
    .modal-overlay.active { display: flex; }
    .modal-box { background: #fff; border-radius: 10px; width: 100%; max-width: 600px; padding: 24px; box-shadow: 0 20px 25px rgba(0,0,0,0.15); max-height: 90vh; overflow-y: auto; }
    .modal-box h3 { margin-top: 0; color: #111827; }
    .form-group { margin-bottom: 14px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 4px; color: #374151; }
    .form-group input, .form-group select, .form-group textarea { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 13px; font-family: inherit; }
  </style>
</head>
<body>
  <div class="header">
    <h1><img src="/branding/logo-horizontal.svg" alt="DoventraSolution" style="height:36px; vertical-align:middle; margin-right:14px; display:inline-block; background:#fff; padding:4px 8px; border-radius:6px;"> Operations &amp; Inventory Management</h1>
    <div class="header-links">
      <button onclick="handleAdminLogout()" style="background:#EF4444; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:700; cursor:pointer; font-size:13px;">Log Out</button>
      <a href="/api/products/export" class="btn btn-secondary" style="color:#fff;background:rgba(255,255,255,0.15);">&#128229; Download Catalog CSV</a>
      <a href="/" target="_blank">&larr; Open Storefront</a>
    </div>
  </div>

  <div class="container">
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-title">Total Active SKUs</div>
        <div class="metric-val">${products.length}</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Inventory Asset Value</div>
        <div class="metric-val">$${totalInventoryVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Enterprise RFQs</div>
        <div class="metric-val">${quotes.length}</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Placed Orders</div>
        <div class="metric-val">${orders.length}</div>
      </div>
      <div class="metric-card">
        <div class="metric-title">Sales Pipeline Volume</div>
        <div class="metric-val">$${totalRev.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
      </div>
    </div>

    <div class="card" id="catalog-section">
      <div class="card-header">
        <div>
          <h3 class="card-title">&#128230; Product Catalog &amp; Inventory</h3>
          <span style="font-size:12px;color:#6b7280;">Manage SKUs, prices, inventory, bulk import/export.</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-primary" onclick="openAddProductModal()">+ Add New SKU</button>
          <button class="btn btn-success" onclick="document.getElementById('csv-file-input').click()">&#128228; Import CSV</button>
          <a href="/api/products/export" class="btn btn-secondary">&#128229; Export CSV</a>
          <input type="file" id="csv-file-input" accept=".csv" style="display:none;" onchange="handleCsvUpload(event)">
        </div>
      </div>
      <div style="padding:14px 24px;background:#f9fafb;border-bottom:1px solid #e5e7eb;display:flex;gap:14px;align-items:center;flex-wrap:wrap;">
        <input type="text" id="admin-search-input" placeholder="Search by SKU, brand, or title..." oninput="filterAdminProducts()" style="padding:8px 12px;border:1px solid #d1d5db;border-radius:6px;width:320px;font-size:13px;">
        <span id="admin-products-count" style="font-size:13px;font-weight:600;color:#6b7280;margin-left:auto;">Showing ${products.length} Products</span>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>Image</th>
              <th>Product Title</th>
              <th>Brand</th>
              <th>Price ($)</th>
              <th>Stock</th>
              <th>Inventory</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="admin-products-tbody">
            ${products.map(p => `
              <tr data-sku="${p.sku.toLowerCase()}" data-brand="${p.brand.toLowerCase()}" data-title="${p.title.toLowerCase()}">
                <td><strong style="color:#0D35A5;">${p.sku}</strong></td>
                <td><img src="${p.image}" alt="" style="width:40px;height:40px;object-fit:contain;background:#fff;border:1px solid #e5e7eb;border-radius:4px;" onerror="this.src='/assets/images/image_48.png'"></td>
                <td style="max-width:300px;"><div style="font-weight:600;line-height:1.3;">${p.title}</div><small style="color:#6b7280;">${p.specs || ''}</small></td>
                <td>${p.brand}</td>
                <td><input type="number" step="0.01" value="${p.price}" onchange="quickUpdatePrice('${p.id}', this.value)" style="width:85px;padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;font-weight:700;color:#0D35A5;"></td>
                <td><select onchange="quickUpdateStock('${p.id}', this.value)" style="padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;font-size:11px;font-weight:700;">
                  <option value="IN STOCK" ${p.stock === 'IN STOCK' ? 'selected' : ''}>IN STOCK</option>
                  <option value="LOW STOCK" ${p.stock === 'LOW STOCK' ? 'selected' : ''}>LOW STOCK</option>
                  <option value="OUT OF STOCK" ${p.stock === 'OUT OF STOCK' ? 'selected' : ''}>OUT OF STOCK</option>
                </select></td>
                <td><input type="number" value="${p.inventory || 10}" onchange="quickUpdateInventory('${p.id}', this.value)" style="width:60px;padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;text-align:center;"></td>
                <td><button class="btn btn-danger" style="padding:4px 8px;font-size:11px;" onclick="deleteProduct('${p.id}', '${p.sku}')">Delete</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent RFQs &amp; BOM Inquiries</h3>
        <span class="badge badge-blue">${quotes.length} Total</span>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead><tr><th>Quote ID</th><th>Date</th><th>Company</th><th>Details</th><th>Status</th></tr></thead>
          <tbody>
            ${quotes.map(q => `<tr>
              <td><strong>${q.id}</strong></td>
              <td>${new Date(q.createdAt).toLocaleDateString()}</td>
              <td><strong>${q.company}</strong><br>${q.name}<br><a href="mailto:${q.email}" style="color:#0D35A5;">${q.email}</a></td>
              <td style="max-width:380px;">${q.details || 'Standard RFQ'}</td>
              <td><span class="badge badge-review">${q.status || 'In Review'}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent Orders</h3>
        <span class="badge badge-success">${orders.length} Orders</span>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead><tr><th>Order ID</th><th>Date</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${orders.map(o => `<tr>
              <td><strong>${o.id}</strong></td>
              <td>${new Date(o.createdAt).toLocaleDateString()}</td>
              <td><strong>${o.customer.company}</strong><br>${o.customer.name}</td>
              <td style="font-weight:700;color:#0D35A5;">$${(o.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
              <td><span class="badge badge-success">${o.status}</span></td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="modal-overlay" id="add-product-modal">
    <div class="modal-box">
      <h3>Add New Enterprise Hardware SKU</h3>
      <form onsubmit="submitNewProduct(event)">
        <div class="form-group"><label>SKU *</label><input type="text" name="sku" required placeholder="e.g. C9300-24T-A"></div>
        <div class="form-group"><label>Brand *</label><input type="text" name="brand" required placeholder="e.g. Cisco, Dell, HPE"></div>
        <div class="form-group"><label>Product Title *</label><input type="text" name="title" required placeholder="Full product title"></div>
        <div class="form-group"><label>Category *</label><select name="category" required>
          <option value="networking-and-connectivity-solutions">Networking</option>
          <option value="computers">Computers</option>
          <option value="servers-and-server-management">Servers</option>
          <option value="ups-power-supplies">Power & UPS</option>
          <option value="storage-memory">Storage</option>
        </select></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group"><label>Price ($) *</label><input type="number" step="0.01" name="price" required></div>
          <div class="form-group"><label>Inventory</label><input type="number" name="inventory" value="10"></div>
        </div>
        <div class="form-group"><label>Specs</label><textarea name="specs" rows="2" placeholder="Technical specs"></textarea></div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;">
          <button type="button" class="btn btn-secondary" onclick="closeAddProductModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save to Catalog</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    function openAddProductModal() { document.getElementById('add-product-modal').classList.add('active'); }
    function closeAddProductModal() { document.getElementById('add-product-modal').classList.remove('active'); }
    async function submitNewProduct(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      const res = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
      const r = await res.json();
      if (r.success) { alert('Product added!'); window.location.reload(); } else { alert(r.error || 'Failed'); }
    }
    async function quickUpdatePrice(id, v) { await fetch('/api/products/update', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id,price:v}) }); }
    async function quickUpdateStock(id, v) { await fetch('/api/products/update', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id,stock:v}) }); }
    async function quickUpdateInventory(id, v) { await fetch('/api/products/update', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id,inventory:v}) }); }
    async function deleteProduct(id, sku) {
      if (!confirm('Delete SKU ' + sku + '?')) return;
      const r = await (await fetch('/api/products/delete', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({id,sku}) })).json();
      if (r.success) window.location.reload(); else alert(r.error || 'Failed');
    }
    function handleCsvUpload(e) {
      const file = e.target.files[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = async function(evt) {
        const r = await (await fetch('/api/products/import', { method:'POST', headers:{'Content-Type':'text/csv'}, body:evt.target.result })).json();
        if (r.success) { alert('Imported: ' + r.created + ' added, ' + r.updated + ' updated'); window.location.reload(); } else { alert(r.error || 'Failed'); }
      };
      reader.readAsText(file);
    }
    function filterAdminProducts() {
      const q = document.getElementById('admin-search-input').value.toLowerCase();
      const rows = document.querySelectorAll('#admin-products-tbody tr');
      let visible = 0;
      rows.forEach(tr => {
        const match = !q || tr.dataset.sku.includes(q) || tr.dataset.brand.includes(q) || tr.dataset.title.includes(q);
        tr.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      document.getElementById('admin-products-count').textContent = 'Showing ' + visible + ' Products';
    }
    async function handleAdminLogout() {
      await fetch('/api/admin/logout', { method: 'POST' });
      window.location.href = '/admin';
    }
  </script>
</body>
</html>`;
}

// Datasheet HTML generator
function getDatasheetHtml(product) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Technical Datasheet - ${product.title} | DoventraSolution</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 40px; color: #111827; background: #fff; }
    .sheet-container { max-width: 800px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; padding: 36px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #353FA3; padding-bottom: 20px; margin-bottom: 28px; }
    .sheet-header img { height: 42px; }
    .doc-type { text-align: right; font-size: 13px; font-weight: 700; color: #353FA3; letter-spacing: 0.05em; text-transform: uppercase; }
    .product-title { font-size: 24px; font-weight: 800; color: #111827; margin: 0 0 10px; }
    .meta-badges { display: flex; gap: 10px; margin-bottom: 24px; }
    .badge { padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 700; }
    .badge-brand { background: #eff1fc; color: #353FA3; }
    .badge-sku { background: #f3f4f6; color: #4b5563; }
    .badge-status { background: #ecfdf5; color: #047857; }
    .section-title { font-size: 16px; font-weight: 700; color: #111827; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; margin: 28px 0 16px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
    th, td { padding: 12px 14px; border: 1px solid #e5e7eb; text-align: left; }
    th { background: #f8fafc; font-weight: 600; color: #475569; width: 35%; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; font-size: 12px; color: #64748b; display: flex; justify-content: space-between; }
    .print-btn { display: inline-block; background: #353FA3; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 700; font-size: 14px; cursor: pointer; border: none; }
    @media print { .no-print { display: none; } body { padding: 0; } .sheet-container { border: none; box-shadow: none; padding: 0; } }
  </style>
</head>
<body>
  <div class="sheet-container">
    <div class="no-print" style="margin-bottom: 20px; text-align: right;">
      <button class="print-btn" onclick="window.print()">&#128438; Print / Save as PDF</button>
    </div>
    <div class="sheet-header">
      <img src="/branding/logo-horizontal.svg" alt="DoventraSolution">
      <div class="doc-type">Official Hardware Datasheet<br><span style="font-size: 11px; color: #64748b; font-weight: 500;">Doc ID: DS-${product.sku}</span></div>
    </div>
    <h1 class="product-title">${product.title}</h1>
    <div class="meta-badges">
      <span class="badge badge-brand">Brand: ${product.brand || 'Doventra Certified'}</span>
      <span class="badge badge-sku">SKU: ${product.sku}</span>
      <span class="badge badge-status">&#10004; Enterprise Certified</span>
    </div>
    <div class="section-title">Hardware Specifications</div>
    <table>
      <tr><th>Category</th><td>${product.category || 'Enterprise Hardware'}</td></tr>
      <tr><th>MPN</th><td>${product.sku}</td></tr>
      <tr><th>Overview</th><td>${product.specs || 'Enterprise mission-critical hardware.'}</td></tr>
      <tr><th>Pricing</th><td>${(product.price || 0).toLocaleString()} USD (Volume discounts apply)</td></tr>
      <tr><th>Warranty</th><td>3-Year Next-Business-Day Replacement</td></tr>
      <tr><th>Compliance</th><td>CE, FCC Class A, RoHS, UL/cUL, Energy Star</td></tr>
    </table>
    <div class="section-title">Procurement Terms</div>
    <p style="font-size: 14px; line-height: 1.6; color: #475569;">DoventraSolution provides multi-vendor supply chain continuity for data centers, corporate IT infrastructure, and government contractors.</p>
    <div class="footer">
      <div>DoventraSolution Inc. &bull; Enterprise IT Sourcing</div>
      <div>sales@doventrasolution.com &bull; (315) 930-4535</div>
    </div>
  </div>
</body>
</html>`;
}

// Master Request Router
function routeRequest(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const method = (req.method || 'GET').toUpperCase();

  // Extract path and normalize
  let rawPath = parsedUrl.pathname || '/';

  // If invoked via Vercel dynamic route, check query.path
  if (parsedUrl.query && parsedUrl.query.path) {
    const p = parsedUrl.query.path;
    rawPath = '/' + (Array.isArray(p) ? p.join('/') : p);
  } else if (req.headers['x-forwarded-uri']) {
    rawPath = url.parse(req.headers['x-forwarded-uri'], true).pathname || rawPath;
  }

  // Strip leading '/api' if present so matching is consistent
  const cleanPath = rawPath.replace(/^\/api(?=\/|$)/, '') || '/';

  // Handle CORS
  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-token'
    });
    res.end();
    return;
  }

  // ==========================================
  // ROUTE HANDLERS
  // ==========================================

  // 1. RFQ / Quote Submission
  if (cleanPath === '/rfq' && method === 'POST') {
    return parseBody(req).then(data => {
      const quoteId = 'RFQ-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
      const newQuote = {
        id: quoteId,
        createdAt: new Date().toISOString(),
        name: data.name || 'Anonymous',
        email: data.email || '',
        company: data.company || 'Not Specified',
        phone: data.phone || '',
        urgency: data.urgency || 'standard',
        details: data.details || data.parts || '',
        items: data.items || [],
        fileName: data.fileName || null,
        fileSize: null,
        status: 'In Review',
        assignedTo: 'Senior IT Procurement Specialist'
      };
      memoryQuotes.unshift(newQuote);
      persistJson('quotes.json', memoryQuotes);
      // Asynchronously dispatch notification emails
      mailer.notifyNewRfq(newQuote).catch(err => console.error('[MAILER ASYNC ERROR]', err));
      return sendJson(res, 201, {
        success: true,
        quoteId,
        status: 'In Review',
        message: 'RFQ received. Expect a quote in 4-8 business hours.',
        quote: newQuote
      });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 2. BOM Upload
  if (cleanPath === '/upload-bom' && method === 'POST') {
    return parseBody(req).then(data => {
      if (!data.fileName || !data.fileData) return sendJson(res, 400, { success: false, error: 'Missing fileName or fileData' });
      mailer.notifyBomUpload(data).catch(err => console.error('[MAILER ASYNC ERROR]', err));
      return sendJson(res, 200, { success: true, fileName: data.fileName, message: 'BOM received for engineering review.' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 3. Checkout / Orders
  if ((cleanPath === '/checkout' || cleanPath === '/orders') && method === 'POST') {
    return parseBody(req).then(data => {
      const orderId = 'ORD-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);
      const items = data.items || [];
      const subtotal = items.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity || 1)), 0);
      const shipping = subtotal >= 2500 ? 0.00 : 75.00;
      const total = subtotal + shipping;
      const newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: {
          name: data.name || (data.customer && data.customer.name) || 'Enterprise Client',
          email: data.email || (data.customer && data.customer.email) || '',
          company: data.company || (data.customer && data.customer.company) || 'Commercial Account',
          phone: data.phone || (data.customer && data.customer.phone) || ''
        },
        paymentMethod: data.paymentMethod || 'Net 30 Enterprise Terms',
        poNumber: data.poNumber || 'PO-' + Math.floor(100000 + Math.random() * 900000),
        shippingAddress: data.shippingAddress || 'Enterprise Delivery Dock',
        items, subtotal, shipping, tax: 0, total,
        status: 'Order Placed - Factory Dispatch'
      };
      memoryOrders.unshift(newOrder);
      persistJson('orders.json', memoryOrders);
      mailer.notifyNewOrder(newOrder).catch(err => console.error('[MAILER ASYNC ERROR]', err));
      return sendJson(res, 201, { success: true, orderId, order: newOrder, message: 'Order placed successfully.' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 4. Products GET
  if (cleanPath === '/products' && method === 'GET') {
    let prods = [...memoryCatalog];
    const { category, brand, search, sort } = parsedUrl.query;
    if (category && category !== 'all') prods = prods.filter(p => p.category === category);
    if (brand) prods = prods.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
    if (search) {
      const q = search.toLowerCase();
      prods = prods.filter(p => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }
    if (sort === 'price-asc') prods.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') prods.sort((a, b) => b.price - a.price);
    if (sort === 'name') prods.sort((a, b) => a.title.localeCompare(b.title));
    return sendJson(res, 200, { success: true, count: prods.length, products: prods });
  }

  // 5. Products POST (create)
  if (cleanPath === '/products' && method === 'POST') {
    return parseBody(req).then(data => {
      if (!data.title || !data.sku) return sendJson(res, 400, { success: false, error: 'Title and SKU required' });
      if (memoryCatalog.find(p => p.sku.toLowerCase() === data.sku.toLowerCase())) {
        return sendJson(res, 400, { success: false, error: `SKU ${data.sku} already exists` });
      }
      const newProduct = {
        id: 'p' + Date.now(),
        sku: String(data.sku).trim(),
        brand: data.brand || 'Doventra Certified',
        title: String(data.title).trim(),
        category: data.category || 'networking-and-connectivity-solutions',
        subcategory: data.subcategory || 'General Hardware',
        price: Number(data.price) || 0,
        comparePrice: data.comparePrice ? Number(data.comparePrice) : null,
        stock: data.stock || 'IN STOCK',
        inventory: data.inventory !== undefined ? Number(data.inventory) : 10,
        specs: data.specs || '',
        image: data.image || '/assets/images/image_48.png',
        featured: false
      };
      memoryCatalog.unshift(newProduct);
      persistJson('catalog.json', memoryCatalog);
      return sendJson(res, 201, { success: true, product: newProduct, message: 'Product added successfully' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 6. Products Update
  if (cleanPath === '/products/update' && method === 'POST') {
    return parseBody(req).then(data => {
      if (!data.id && !data.sku) return sendJson(res, 400, { success: false, error: 'id or sku required' });
      const idx = memoryCatalog.findIndex(p => p.id === data.id || p.sku.toLowerCase() === String(data.sku).toLowerCase());
      if (idx === -1) return sendJson(res, 404, { success: false, error: 'Product not found' });
      ['title', 'brand', 'category', 'subcategory', 'stock', 'specs', 'image'].forEach(k => { if (data[k] !== undefined) memoryCatalog[idx][k] = data[k]; });
      if (data.price !== undefined) memoryCatalog[idx].price = Number(data.price);
      if (data.inventory !== undefined) memoryCatalog[idx].inventory = Number(data.inventory);
      if (data.comparePrice !== undefined) memoryCatalog[idx].comparePrice = data.comparePrice ? Number(data.comparePrice) : null;
      persistJson('catalog.json', memoryCatalog);
      return sendJson(res, 200, { success: true, product: memoryCatalog[idx], message: 'Updated' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 7. Products Delete
  if (cleanPath === '/products/delete' && method === 'POST') {
    return parseBody(req).then(data => {
      if (!data.id && !data.sku) return sendJson(res, 400, { success: false, error: 'id or sku required' });
      const prevLen = memoryCatalog.length;
      memoryCatalog = memoryCatalog.filter(p => p.id !== data.id && p.sku !== data.sku);
      if (memoryCatalog.length === prevLen) return sendJson(res, 404, { success: false, error: 'Not found' });
      persistJson('catalog.json', memoryCatalog);
      return sendJson(res, 200, { success: true, message: 'Deleted' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 8. Products Export
  if (cleanPath === '/products/export' && method === 'GET') {
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="doventra_catalog.csv"',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(productsToCsv(memoryCatalog));
    return;
  }

  // 9. Products Import
  if (cleanPath === '/products/import' && method === 'POST') {
    return parseBody(req).then(body => {
      let csvContent = typeof body === 'string' ? body : (body.csvData || '');
      if (csvContent.startsWith('data:')) csvContent = Buffer.from(csvContent.split(',')[1], 'base64').toString('utf8');
      if (!csvContent.trim()) return sendJson(res, 400, { success: false, error: 'Empty CSV' });
      const rows = parseCsv(csvContent);
      if (rows.length < 2) return sendJson(res, 400, { success: false, error: 'Need headers + data' });
      const headers = rows[0].map(h => h.toLowerCase().trim());
      const skuIdx = headers.indexOf('sku'), titleIdx = headers.indexOf('title');
      if (skuIdx === -1 || titleIdx === -1) return sendJson(res, 400, { success: false, error: 'Need sku and title columns' });
      const priceIdx = headers.indexOf('price'), brandIdx = headers.indexOf('brand');
      let created = 0, updated = 0;
      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row[skuIdx]) continue;
        const sku = String(row[skuIdx]).trim();
        const existIdx = memoryCatalog.findIndex(p => p.sku.toLowerCase() === sku.toLowerCase());
        const pd = {
          sku,
          title: row[titleIdx]?.trim() || 'Product',
          brand: brandIdx !== -1 && row[brandIdx] ? row[brandIdx].trim() : 'Doventra Certified',
          price: priceIdx !== -1 && row[priceIdx] ? Number(row[priceIdx].replace(/[^0-9.]/g, '')) || 0 : 0
        };
        if (existIdx !== -1) { Object.assign(memoryCatalog[existIdx], pd); updated++; }
        else {
          pd.id = 'p' + (Date.now() + r);
          pd.stock = 'IN STOCK';
          pd.inventory = 10;
          pd.category = 'networking-and-connectivity-solutions';
          pd.image = '/assets/images/image_48.png';
          memoryCatalog.push(pd);
          created++;
        }
      }
      persistJson('catalog.json', memoryCatalog);
      return sendJson(res, 200, { success: true, created, updated, total: memoryCatalog.length, message: `${created} added, ${updated} updated` });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 10. Search & Suggestions
  if (cleanPath === '/search' || cleanPath.startsWith('/search/') || cleanPath === '/search/suggest.json') {
    const q = (parsedUrl.query.q || parsedUrl.query.query || '').trim().toLowerCase();
    if (!q) return sendJson(res, 200, cleanPath.includes('suggest') ? { resources: { results: { products: [] } } } : { success: true, results: [] });
    const matches = memoryCatalog.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    ).slice(0, 8);
    if (cleanPath.includes('suggest')) {
      return sendJson(res, 200, {
        resources: {
          results: {
            products: matches.map(m => ({ id: m.id, title: m.title, handle: m.sku, price: m.price, image: m.image, vendor: m.brand }))
          }
        }
      });
    }
    return sendJson(res, 200, { success: true, query: q, count: matches.length, results: matches });
  }

  // 11. Datasheet HTML
  if (cleanPath === '/products/datasheet') {
    const sku = parsedUrl.query.sku;
    const product = memoryCatalog.find(p => p.sku === sku) || {
      title: 'Enterprise Server Component',
      sku: sku || 'DOV-SPEC',
      category: 'Data Center Infrastructure',
      brand: 'Doventra Certified',
      price: 1299,
      specs: 'Enterprise architecture, rackmount form factor, redundant power supply.'
    };
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(getDatasheetHtml(product));
    return;
  }

  // 12. Admin Login API
  if (cleanPath === '/admin/login' && method === 'POST') {
    return parseBody(req).then(body => {
      if (body.password === ADMIN_PASSWORD) {
        const token = generateSessionToken();
        adminSessions.set(token, Date.now() + 24 * 60 * 60 * 1000);
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Set-Cookie': `doventra_admin_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ success: true, message: 'Authentication successful', token }));
        return;
      }
      return sendJson(res, 401, { success: false, message: 'Invalid administrative password' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 13. Admin Logout API
  if (cleanPath === '/admin/logout' && method === 'POST') {
    const cookies = parseCookies(req);
    const token = cookies['doventra_admin_session'];
    if (token) adminSessions.delete(token);
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': 'doventra_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({ success: true, message: 'Logged out' }));
    return;
  }

  // 14. Admin Overview API
  if (cleanPath === '/admin/overview' && method === 'GET') {
    const totalRev = memoryOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    return sendJson(res, 200, {
      success: true,
      metrics: {
        totalQuotes: memoryQuotes.length,
        totalOrders: memoryOrders.length,
        totalRevenue: totalRev,
        totalSubscribers: memorySubscribers.length,
        totalCatalogItems: memoryCatalog.length
      }
    });
  }

  // 14b. Admin Verify SMTP
  if (cleanPath === '/admin/verify-smtp' && method === 'GET') {
    const isAuthed = verifyAdminSession(req);
    if (!isAuthed) return sendJson(res, 401, { success: false, error: 'Unauthorized' });
    return mailer.verifySmtp().then(result => {
      if (result.success) {
        mailer.sendMail({
          to: 'info@doventrasolution.com',
          subject: '[System Verification] DoventraSolution Email Engine Active',
          html: '<p>This is a live verification email from your production website at <strong>https://www.doventrasolution.com</strong>. Your SMTP email dispatch system is fully functional.</p>',
          text: 'This is a live verification email from your production website. Your SMTP email dispatch is fully functional.'
        });
      }
      return sendJson(res, 200, result);
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 15. Admin Portal Page
  if (cleanPath === '/admin' || cleanPath === '/admin/') {
    const isAuthed = verifyAdminSession(req);
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    if (!isAuthed) {
      res.end(getAdminLoginHtml());
    } else {
      res.end(getAdminDashboardHtml(memoryCatalog, memoryQuotes, memoryOrders, memorySubscribers));
    }
    return;
  }

  // 16. Newsletter
  if (cleanPath === '/newsletter' && method === 'POST') {
    return parseBody(req).then(data => {
      const email = (data.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) return sendJson(res, 400, { success: false, error: 'Valid email required' });
      if (!memorySubscribers.some(s => s.email === email)) {
        memorySubscribers.unshift({ email, subscribedAt: new Date().toISOString() });
        persistJson('subscribers.json', memorySubscribers);
      }
      return sendJson(res, 200, { success: true, message: 'Subscribed to Enterprise Hardware alerts.' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 17. Contact
  if (cleanPath === '/contact' && method === 'POST') {
    return parseBody(req).then(data => {
      const contactItem = { id: 'MSG-' + Date.now(), createdAt: new Date().toISOString(), ...data };
      memoryContacts.unshift(contactItem);
      mailer.notifyNewContact(contactItem).catch(err => console.error('[MAILER ASYNC ERROR]', err));
      return sendJson(res, 200, { success: true, message: 'Message sent to Doventra Solution account team.' });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // 18. Cart API
  if (cleanPath === '/cart.js' || cleanPath === '/cart') {
    const { cart } = getClientCart(req);
    return sendJson(res, 200, cart);
  }
  if (cleanPath === '/cart/add.js' || cleanPath === '/cart/add') {
    return parseBody(req).then(data => {
      const { cart } = getClientCart(req);
      const item = {
        id: data.id || Date.now(),
        title: data.title || 'Product',
        price: Number(data.price) || 0,
        quantity: Number(data.quantity) || 1,
        image: data.image || ''
      };
      cart.items.push(item);
      cart.item_count = cart.items.reduce((s, i) => s + i.quantity, 0);
      cart.total_price = cart.items.reduce((s, i) => s + (i.price * i.quantity), 0);
      return sendJson(res, 200, { success: true, cart });
    }).catch(e => sendJson(res, 500, { success: false, error: e.message }));
  }

  // Unmatched API endpoint
  return sendJson(res, 404, {
    success: false,
    error: 'API endpoint not found',
    requestedPath: rawPath
  });
}

// Export for Vercel
module.exports = (req, res) => {
  return routeRequest(req, res);
};
