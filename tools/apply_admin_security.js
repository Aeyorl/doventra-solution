const fs = require('fs');

let code = fs.readFileSync('server.js', 'utf8');

// 1. Add Session Management and Admin Auth Helpers at top
const adminAuthHelpers = `
// ==========================================
// ADMIN AUTHENTICATION & SESSION MANAGEMENT
// ==========================================
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'doventra2026';
const adminSessions = new Map(); // token -> expiry timestamp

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
  // Check header token
  const authHeader = req.headers['authorization'] || req.headers['x-admin-token'];
  if (authHeader) {
    const token = authHeader.replace('Bearer ', '').trim();
    if (adminSessions.has(token) && adminSessions.get(token) > Date.now()) {
      return true;
    }
  }

  // Check cookie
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
`;

if (!code.includes('ADMIN AUTHENTICATION & SESSION MANAGEMENT')) {
  // Insert right after crypto import or activeCarts
  code = code.replace(
    'const activeCarts = new Map();',
    'const activeCarts = new Map();\n' + adminAuthHelpers
  );
}

// 2. Add Login, Logout and Datasheet Endpoints before Admin Portal UI
const adminAuthEndpoints = `
  // 14a. Admin Login Endpoint
  if (pathname === '/api/admin/login' && method === 'POST') {
    const body = await parseBody(req);
    const pass = body.password || '';

    if (pass === ADMIN_PASSWORD) {
      const token = generateSessionToken();
      // Valid for 24 hours
      adminSessions.set(token, Date.now() + 24 * 60 * 60 * 1000);

      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': \`doventra_admin_session=\${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400\`,
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ success: true, message: 'Authentication successful', token }));
      return;
    } else {
      sendJson(401, { success: false, message: 'Invalid administrative password' });
      return;
    }
  }

  // 14b. Admin Logout Endpoint
  if (pathname === '/api/admin/logout' && method === 'POST') {
    const cookies = parseCookies(req);
    const token = cookies['doventra_admin_session'];
    if (token) adminSessions.delete(token);

    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Set-Cookie': 'doventra_admin_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify({ success: true, message: 'Logged out successfully' }));
    return;
  }

  // 14c. Technical Datasheet Generator (/api/products/datasheet?sku=...)
  if (pathname === '/api/products/datasheet' && method === 'GET') {
    const sku = parsedUrl.query.sku;
    const products = readJson('catalog.json');
    const product = products.find(p => p.sku === sku) || {
      title: 'Enterprise Server Component',
      sku: sku || 'DOV-SPEC',
      category: 'Data Center Infrastructure',
      brand: 'Doventra Certified',
      price: 1299,
      specs: 'Enterprise architecture, rackmount form factor, redundant power supply, 24/7 technical warranty.'
    };

    const datasheetHtml = \`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Technical Datasheet - \${product.title} | DoventraSolution</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 40px; color: #111827; background: #fff; }
    .sheet-container { max-width: 800px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; padding: 36px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .sheet-header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #353FA3; padding-bottom: 20px; margin-bottom: 28px; }
    .sheet-header img { height: 42px; }
    .doc-type { text-align: right; font-size: 13px; font-weight: 700; color: #353FA3; letter-spacing: 0.05em; text-transform: uppercase; }
    .product-title { font-size: 24px; font-weight: 800; color: #111827; margin: 0 0 10px; line-height: 1.25; }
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
      <div class="doc-type">
        Official Hardware Datasheet<br>
        <span style="font-size: 11px; color: #64748b; font-weight: 500;">Doc ID: DS-\${product.sku}</span>
      </div>
    </div>

    <h1 class="product-title">\${product.title}</h1>
    <div class="meta-badges">
      <span class="badge badge-brand">Brand: \${product.brand || 'Doventra Certified'}</span>
      <span class="badge badge-sku">SKU: \${product.sku}</span>
      <span class="badge badge-status">&#10004; Enterprise Factory Certified</span>
    </div>

    <div class="section-title">Hardware Specifications & Architecture</div>
    <table>
      <tr><th>Hardware Category</th><td>\${product.category || 'Enterprise Hardware'}</td></tr>
      <tr><th>Manufacturer Part Number (MPN)</th><td>\${product.sku}</td></tr>
      <tr><th>Architectural Overview</th><td>\${product.specs || 'Enterprise mission-critical hardware component.'}</td></tr>
      <tr><th>Standard Commercial Pricing</th><td>$\${(product.price || 0).toLocaleString()} USD (Volume discounts apply)</td></tr>
      <tr><th>Factory Warranty</th><td>3-Year Comprehensive Next-Business-Day Replacement</td></tr>
      <tr><th>Compliance & Certifications</th><td>CE, FCC Class A, RoHS, UL/cUL, Energy Star Compliant</td></tr>
    </table>

    <div class="section-title">Procurement & Deployment Terms</div>
    <p style="font-size: 14px; line-height: 1.6; color: #475569;">
      DoventraSolution provides multi-vendor supply chain continuity for data centers, corporate IT infrastructure, and government contractors. All hardware is serialized, stress-tested, and dispatched with tamper-evident enterprise packaging.
    </p>

    <div class="footer">
      <div>DoventraSolution Inc. &bull; Enterprise IT Sourcing & Distribution</div>
      <div>sales@doventrasolution.com &bull; (315) 930-4535</div>
    </div>
  </div>
</body>
</html>\`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(datasheetHtml);
    return;
  }
`;

if (!code.includes('Admin Login Endpoint')) {
  code = code.replace(
    "// 15. Admin Portal UI (/admin)",
    adminAuthEndpoints + '\n  // 15. Admin Portal UI (/admin)'
  );
}

// 3. Update /admin Route with Authentication Check & Login Page
const oldAdminRouteBlock = /if \(pathname === '\/admin' \|\| pathname === '\/admin\/'\) \{[\s\S]*?const adminHtml = `<!DOCTYPE html>/;

const newAdminRouteBlock = `if (pathname === '/admin' || pathname === '/admin/') {
    // Check Authentication
    const isAuthenticated = verifyAdminSession(req);

    if (!isAuthenticated) {
      // Render Branded Admin Login Page
      const loginHtml = \`<!DOCTYPE html>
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
</html>\`;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(loginHtml);
      return;
    }

    const quotes = readJson('quotes.json');
    const orders = readJson('orders.json');
    const subscribers = readJson('subscribers.json');
    const products = readJson('catalog.json');
    const totalRev = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalInventoryVal = products.reduce((sum, p) => sum + ((p.price || 0) * (p.inventory || 0)), 0);

    const adminHtml = \`<!DOCTYPE html>`;

code = code.replace(oldAdminRouteBlock, newAdminRouteBlock);

// 4. Add Logout button to the Admin Portal Header inside adminHtml
const oldAdminHeaderBar = '<div class="header-links">';
const newAdminHeaderBar = `<div class="header-links">
      <button onclick="handleAdminLogout()" style="background:#EF4444; color:#fff; border:none; padding:8px 16px; border-radius:6px; font-weight:700; cursor:pointer; font-size:13px;">Log Out</button>`;

if (code.includes(oldAdminHeaderBar)) {
  code = code.replace(oldAdminHeaderBar, newAdminHeaderBar);
}

// 5. Add handleAdminLogout script function to adminHtml
const adminLogoutScript = `
    async function handleAdminLogout() {
      if (confirm('Log out from administrative session?')) {
        await fetch('/api/admin/logout', { method: 'POST' });
        window.location.reload();
      }
    }
`;

if (!code.includes('handleAdminLogout()')) {
  code = code.replace('</body>', `<script>${adminLogoutScript}</script></body>`);
}

fs.writeFileSync('server.js', code, 'utf8');
console.log('Successfully updated server.js with admin auth lock & product datasheet generator!');
