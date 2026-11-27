const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;

// Ensure runtime directories exist
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Data Helpers
function readJson(file, fallback = []) {
  const filePath = path.join(DATA_DIR, file);
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  } catch (e) {
    console.error(`Error reading ${file}:`, e.message);
  }
  return fallback;
}

function writeJson(file, data) {
  const filePath = path.join(DATA_DIR, file);
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.error(`Error writing ${file}:`, e.message);
    return false;
  }
}

// In-memory cart store per session / IP
const activeCarts = new Map();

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


function getClientCart(req) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'default-session';
  if (!activeCarts.has(ip)) {
    activeCarts.set(ip, {
      items: [],
      item_count: 0,
      total_price: 0
    });
  }
  return { ip, cart: activeCarts.get(ip) };
}

// Parse request body helper
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
      if (body.length > 50 * 1024 * 1024) { // 50MB limit
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      const contentType = req.headers['content-type'] || '';
      if (contentType.includes('application/json')) {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch (e) {
          resolve({});
        }
      } else if (contentType.includes('application/x-www-form-urlencoded')) {
        const params = new URLSearchParams(body);
        const obj = {};
        for (const [key, val] of params.entries()) {
          obj[key] = val;
        }
        resolve(obj);
      } else {
        resolve(body);
      }
    });
    req.on('error', reject);
  });
}

// Robust CSV Parser
function parseCsv(csvText) {
  const lines = [];
  let row = [];
  let inQuotes = false;
  let current = '';

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && next === '\n') i++;
      row.push(current.trim());
      if (row.some(c => c !== '')) lines.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }
  if (current || row.length > 0) {
    row.push(current.trim());
    if (row.some(c => c !== '')) lines.push(row);
  }
  return lines;
}

// Convert products to CSV format
function productsToCsv(products) {
  const headers = ['id', 'sku', 'brand', 'title', 'category', 'subcategory', 'price', 'comparePrice', 'stock', 'inventory', 'specs', 'image'];
  const rows = [headers.join(',')];

  products.forEach(p => {
    const values = headers.map(h => {
      let val = p[h] !== undefined && p[h] !== null ? String(p[h]) : '';
      if (val.includes(',') || val.includes('"') || val.includes('\n')) {
        val = `"${val.replace(/"/g, '""')}"`;
      }
      return val;
    });
    rows.push(values.join(','));
  });

  return rows.join('\r\n');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  '.csv': 'text/csv; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml'
};

async function requestHandler(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = decodeURIComponent(parsedUrl.pathname);
  const method = req.method.toUpperCase();

  // Helper for JSON responses
  const sendJson = (statusCode, data) => {
    res.writeHead(statusCode, {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end(JSON.stringify(data));
  };

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    res.end();
    return;
  }

  // ==========================================
  // DELEGATE API & ADMIN TO API HANDLER
  // ==========================================
  if (
    pathname.startsWith('/api/') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/cart.js' ||
    pathname.startsWith('/cart/') ||
    pathname.startsWith('/search/suggest.json')
  ) {
    const apiHandler = require('./api/index.js');
    return apiHandler(req, res);
  }


  // 1. RFQ / Quote Submission API
  if (pathname === '/api/rfq' && method === 'POST') {
    try {
      const data = await parseBody(req);
      const quotes = readJson('quotes.json');

      const quoteId = 'RFQ-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
      let savedFileName = null;
      let savedFileSize = null;

      if (data.fileData && data.fileName) {
        try {
          const safeFileName = `${Date.now()}_${data.fileName.replace(/[^a-zA-Z0-9_\.-]/g, '_')}`;
          const base64Data = data.fileData.replace(/^data:[^;]+;base64,/, '');
          const buffer = Buffer.from(base64Data, 'base64');
          fs.writeFileSync(path.join(UPLOADS_DIR, safeFileName), buffer);
          savedFileName = safeFileName;
          savedFileSize = buffer.length;
        } catch (fileErr) {
          console.error('Failed to save attached BOM file:', fileErr);
        }
      }

      const newQuote = {
        id: quoteId,
        createdAt: new Date().toISOString(),
        name: data.name || 'Anonymous Contact',
        email: data.email || '',
        company: data.company || 'Not Specified',
        phone: data.phone || '',
        urgency: data.urgency || 'standard',
        details: data.details || data.parts || '',
        items: data.items || [],
        fileName: savedFileName || data.fileName || null,
        fileSize: savedFileSize || null,
        status: 'In Review',
        assignedTo: 'Senior IT Procurement Specialist'
      };

      quotes.unshift(newQuote);
      writeJson('quotes.json', quotes);

      console.log(`[BACKEND] New RFQ created: ${quoteId} from ${newQuote.email} (${newQuote.company})`);

      sendJson(201, {
        success: true,
        quoteId: quoteId,
        status: newQuote.status,
        message: 'Your RFQ has been received and routed to a dedicated IT hardware specialist. Expect a quote in 4-8 business hours.',
        quote: newQuote
      });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 2. Direct BOM File Upload API
  if (pathname === '/api/upload-bom' && method === 'POST') {
    try {
      const data = await parseBody(req);
      if (!data.fileName || !data.fileData) {
        sendJson(400, { success: false, error: 'Missing fileName or fileData' });
        return;
      }
      const safeFileName = `${Date.now()}_${data.fileName.replace(/[^a-zA-Z0-9_\.-]/g, '_')}`;
      const base64Data = data.fileData.replace(/^data:[^;]+;base64,/, '');
      const buffer = Buffer.from(base64Data, 'base64');
      fs.writeFileSync(path.join(UPLOADS_DIR, safeFileName), buffer);

      sendJson(200, {
        success: true,
        fileName: safeFileName,
        originalName: data.fileName,
        size: buffer.length,
        url: `/uploads/${safeFileName}`
      });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 3. Download/View Uploaded BOM Files
  if (pathname.startsWith('/uploads/')) {
    const filename = path.basename(pathname);
    const filePath = path.join(UPLOADS_DIR, filename);
    if (fs.existsSync(filePath)) {
      const ext = path.extname(filePath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(filePath).pipe(res);
      return;
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('File Not Found');
      return;
    }
  }

  // 4. Enterprise Order / Checkout API
  if ((pathname === '/api/checkout' || pathname === '/api/orders') && method === 'POST') {
    try {
      const data = await parseBody(req);
      const orders = readJson('orders.json');
      const orderId = 'ORD-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000);

      const items = data.items || [];
      const subtotal = items.reduce((sum, i) => sum + (Number(i.price) * Number(i.quantity || 1)), 0);
      const shipping = subtotal >= 2500 ? 0.00 : 75.00;
      const tax = 0.00;
      const total = subtotal + shipping + tax;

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
        items: items,
        subtotal: subtotal,
        shipping: shipping,
        tax: tax,
        total: total,
        status: 'Order Placed - Factory Dispatch'
      };

      orders.unshift(newOrder);
      writeJson('orders.json', orders);

      const { cart } = getClientCart(req);
      cart.items = [];
      cart.item_count = 0;
      cart.total_price = 0;

      console.log(`[BACKEND] Order Placed: ${orderId} by ${newOrder.customer.email} (Total: $${total.toFixed(2)})`);

      sendJson(201, {
        success: true,
        orderId: orderId,
        order: newOrder,
        message: 'Order placed successfully with factory dispatch tracking.'
      });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 5. Product Catalog API (GET list)
  if (pathname === '/api/products' && method === 'GET') {
    let products = readJson('catalog.json');
    const { category, brand, search, sort } = parsedUrl.query;

    if (category && category !== 'all') {
      products = products.filter(p => p.category === category);
    }
    if (brand) {
      products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      products = products.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
      );
    }
    if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
    if (sort === 'name') products.sort((a, b) => a.title.localeCompare(b.title));

    sendJson(200, { success: true, count: products.length, products });
    return;
  }

  // 6. Product Creation API
  if (pathname === '/api/products' && method === 'POST') {
    try {
      const data = await parseBody(req);
      if (!data.title || !data.sku) {
        sendJson(400, { success: false, error: 'Product Title and SKU are required' });
        return;
      }
      const products = readJson('catalog.json');
      const existing = products.find(p => p.sku.toLowerCase() === data.sku.toLowerCase());
      if (existing) {
        sendJson(400, { success: false, error: `Product with SKU ${data.sku} already exists` });
        return;
      }

      const newProduct = {
        id: 'p' + (Date.now()),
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
        featured: Boolean(data.featured)
      };

      products.unshift(newProduct);
      writeJson('catalog.json', products);

      sendJson(201, { success: true, product: newProduct, message: 'Product added successfully' });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 7. Product Update API
  if (pathname === '/api/products/update' && method === 'POST') {
    try {
      const data = await parseBody(req);
      if (!data.id && !data.sku) {
        sendJson(400, { success: false, error: 'Product id or sku required for update' });
        return;
      }
      const products = readJson('catalog.json');
      const idx = products.findIndex(p => p.id === data.id || p.sku.toLowerCase() === String(data.sku).toLowerCase());
      if (idx === -1) {
        sendJson(404, { success: false, error: 'Product not found' });
        return;
      }

      // Merge fields
      if (data.title !== undefined) products[idx].title = data.title;
      if (data.brand !== undefined) products[idx].brand = data.brand;
      if (data.category !== undefined) products[idx].category = data.category;
      if (data.subcategory !== undefined) products[idx].subcategory = data.subcategory;
      if (data.price !== undefined) products[idx].price = Number(data.price);
      if (data.comparePrice !== undefined) products[idx].comparePrice = data.comparePrice ? Number(data.comparePrice) : null;
      if (data.stock !== undefined) products[idx].stock = data.stock;
      if (data.inventory !== undefined) products[idx].inventory = Number(data.inventory);
      if (data.specs !== undefined) products[idx].specs = data.specs;
      if (data.image !== undefined) products[idx].image = data.image;

      writeJson('catalog.json', products);
      sendJson(200, { success: true, product: products[idx], message: 'Product updated successfully' });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 8. Product Delete API
  if (pathname === '/api/products/delete' && method === 'POST') {
    try {
      const data = await parseBody(req);
      if (!data.id && !data.sku) {
        sendJson(400, { success: false, error: 'Product id or sku required for deletion' });
        return;
      }
      let products = readJson('catalog.json');
      const initialLen = products.length;
      products = products.filter(p => p.id !== data.id && p.sku !== data.sku);

      if (products.length === initialLen) {
        sendJson(404, { success: false, error: 'Product not found' });
        return;
      }

      writeJson('catalog.json', products);
      sendJson(200, { success: true, message: 'Product deleted from catalog' });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 9. Catalog CSV Export API
  if (pathname === '/api/products/export' && method === 'GET') {
    const products = readJson('catalog.json');
    const csvData = productsToCsv(products);
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="doventra_hardware_catalog.csv"',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(csvData);
    return;
  }

  // 10. Catalog CSV Bulk Import API
  if (pathname === '/api/products/import' && method === 'POST') {
    try {
      const body = await parseBody(req);
      let csvContent = '';

      if (typeof body === 'string') {
        csvContent = body;
      } else if (body.csvData) {
        if (body.csvData.startsWith('data:')) {
          const b64 = body.csvData.split(',')[1];
          csvContent = Buffer.from(b64, 'base64').toString('utf8');
        } else {
          csvContent = body.csvData;
        }
      }

      if (!csvContent || csvContent.trim().length === 0) {
        sendJson(400, { success: false, error: 'Empty CSV content' });
        return;
      }

      const rows = parseCsv(csvContent);
      if (rows.length < 2) {
        sendJson(400, { success: false, error: 'CSV must contain headers and at least one data row' });
        return;
      }

      const headers = rows[0].map(h => h.toLowerCase().trim());
      const skuIdx = headers.indexOf('sku');
      const titleIdx = headers.indexOf('title');
      const priceIdx = headers.indexOf('price');
      const brandIdx = headers.indexOf('brand');
      const catIdx = headers.indexOf('category');
      const subcatIdx = headers.indexOf('subcategory');
      const compPriceIdx = headers.indexOf('compareprice');
      const stockIdx = headers.indexOf('stock');
      const invIdx = headers.indexOf('inventory');
      const specsIdx = headers.indexOf('specs');
      const imgIdx = headers.indexOf('image');

      if (skuIdx === -1 || titleIdx === -1) {
        sendJson(400, { success: false, error: 'CSV must contain at least "sku" and "title" columns' });
        return;
      }

      const products = readJson('catalog.json');
      let createdCount = 0;
      let updatedCount = 0;

      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (row.length === 0 || !row[skuIdx]) continue;

        const sku = String(row[skuIdx]).trim();
        const existingIdx = products.findIndex(p => p.sku.toLowerCase() === sku.toLowerCase());

        const prodData = {
          sku: sku,
          title: row[titleIdx] ? String(row[titleIdx]).trim() : 'Hardware Product',
          brand: brandIdx !== -1 && row[brandIdx] ? row[brandIdx].trim() : 'Doventra Certified',
          category: catIdx !== -1 && row[catIdx] ? row[catIdx].trim() : 'networking-and-connectivity-solutions',
          subcategory: subcatIdx !== -1 && row[subcatIdx] ? row[subcatIdx].trim() : 'General',
          price: priceIdx !== -1 && row[priceIdx] ? Number(row[priceIdx].replace(/[^0-9.]/g, '')) || 0 : 0,
          comparePrice: compPriceIdx !== -1 && row[compPriceIdx] ? Number(row[compPriceIdx].replace(/[^0-9.]/g, '')) || null : null,
          stock: stockIdx !== -1 && row[stockIdx] ? row[stockIdx].trim() : 'IN STOCK',
          inventory: invIdx !== -1 && row[invIdx] ? Number(row[invIdx]) || 10 : 10,
          specs: specsIdx !== -1 && row[specsIdx] ? row[specsIdx].trim() : '',
          image: imgIdx !== -1 && row[imgIdx] ? row[imgIdx].trim() : '/assets/images/image_48.png',
          featured: false
        };

        if (existingIdx !== -1) {
          products[existingIdx] = { ...products[existingIdx], ...prodData };
          updatedCount++;
        } else {
          prodData.id = 'p' + (Date.now() + r);
          products.push(prodData);
          createdCount++;
        }
      }

      writeJson('catalog.json', products);
      console.log(`[CSV IMPORT] Successfully imported: ${createdCount} created, ${updatedCount} updated.`);

      sendJson(200, {
        success: true,
        created: createdCount,
        updated: updatedCount,
        total: products.length,
        message: `Successfully processed CSV: ${createdCount} added, ${updatedCount} updated.`
      });
      return;
    } catch (e) {
      sendJson(500, { success: false, error: e.message });
      return;
    }
  }

  // 11. Live Search API
  if ((pathname === '/api/search' || pathname.startsWith('/search/suggest.json')) && method === 'GET') {
    const q = (parsedUrl.query.q || parsedUrl.query.query || '').trim().toLowerCase();
    const products = readJson('catalog.json');

    if (!q) {
      sendJson(200, { success: true, results: [] });
      return;
    }

    const matches = products.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    ).slice(0, 8);

    if (pathname.startsWith('/search/suggest.json')) {
      sendJson(200, {
        resources: {
          results: {
            products: matches.map(m => ({
              id: m.id,
              title: m.title,
              handle: m.sku,
              price: m.price,
              image: m.image,
              vendor: m.brand
            }))
          }
        }
      });
      return;
    }

    sendJson(200, { success: true, query: q, count: matches.length, results: matches });
    return;
  }

  // 12. Newsletter Subscription API
  if (pathname === '/api/newsletter' && method === 'POST') {
    const data = await parseBody(req);
    const email = (data.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      sendJson(400, { success: false, error: 'Valid email is required' });
      return;
    }
    const subscribers = readJson('subscribers.json');
    if (!subscribers.some(s => s.email === email)) {
      subscribers.unshift({ email, subscribedAt: new Date().toISOString() });
      writeJson('subscribers.json', subscribers);
    }
    sendJson(200, { success: true, message: 'Subscribed to Enterprise Hardware updates & bulk alerts.' });
    return;
  }

  // 13. Contact Form API
  if (pathname === '/api/contact' && method === 'POST') {
    const data = await parseBody(req);
    const contacts = readJson('contacts.json');
    contacts.unshift({
      id: 'MSG-' + Date.now(),
      createdAt: new Date().toISOString(),
      ...data
    });
    writeJson('contacts.json', contacts);
    sendJson(200, { success: true, message: 'Message sent to Doventra Solution account team.' });
    return;
  }

  // 14. Admin Overview API
  if (pathname === '/api/admin/overview' && method === 'GET') {
    const quotes = readJson('quotes.json');
    const orders = readJson('orders.json');
    const subscribers = readJson('subscribers.json');
    const products = readJson('catalog.json');

    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalInventoryUnits = products.reduce((sum, p) => sum + (p.inventory || 0), 0);
    const totalInventoryValue = products.reduce((sum, p) => sum + ((p.price || 0) * (p.inventory || 0)), 0);

    sendJson(200, {
      success: true,
      metrics: {
        totalQuotes: quotes.length,
        totalOrders: orders.length,
        totalRevenue: totalRevenue,
        totalSubscribers: subscribers.length,
        totalCatalogItems: products.length,
        totalInventoryUnits: totalInventoryUnits,
        totalInventoryValue: totalInventoryValue
      },
      recentQuotes: quotes.slice(0, 10),
      recentOrders: orders.slice(0, 10),
      subscribers: subscribers.slice(0, 20)
    });
    return;
  }

  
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
        'Set-Cookie': `doventra_admin_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=86400`,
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

    const datasheetHtml = `<!DOCTYPE html>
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
        <span style="font-size: 11px; color: #64748b; font-weight: 500;">Doc ID: DS-${product.sku}</span>
      </div>
    </div>

    <h1 class="product-title">${product.title}</h1>
    <div class="meta-badges">
      <span class="badge badge-brand">Brand: ${product.brand || 'Doventra Certified'}</span>
      <span class="badge badge-sku">SKU: ${product.sku}</span>
      <span class="badge badge-status">&#10004; Enterprise Factory Certified</span>
    </div>

    <div class="section-title">Hardware Specifications & Architecture</div>
    <table>
      <tr><th>Hardware Category</th><td>${product.category || 'Enterprise Hardware'}</td></tr>
      <tr><th>Manufacturer Part Number (MPN)</th><td>${product.sku}</td></tr>
      <tr><th>Architectural Overview</th><td>${product.specs || 'Enterprise mission-critical hardware component.'}</td></tr>
      <tr><th>Standard Commercial Pricing</th><td>${(product.price || 0).toLocaleString()} USD (Volume discounts apply)</td></tr>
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
</html>`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(datasheetHtml);
    return;
  }

  // 15. Admin Portal UI (/admin)
  if (pathname === '/admin' || pathname === '/admin/') {
    // Check Authentication
    const isAuthenticated = verifyAdminSession(req);

    if (!isAuthenticated) {
      // Render Branded Admin Login Page
      const loginHtml = `<!DOCTYPE html>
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

    const adminHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Doventra Solution - Enterprise Operations Admin</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body { font-family: 'Inter', sans-serif; background: #f3f4f6; color: #111827; margin: 0; padding: 0; }
    .header { background: #0D35A5; color: #fff; padding: 18px 32px; display: flex; align-items: center; justify-content: space-between; }
    .header h1 { margin: 0; font-size: 20px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .header-links { display: flex; gap: 12px; }
    .header a { color: #e0e7ff; text-decoration: none; font-size: 14px; font-weight: 600; padding: 8px 16px; border: 1px solid rgba(255,255,255,0.3); border-radius: 6px; transition: background 0.2s; }
    .header a:hover { background: rgba(255,255,255,0.1); }
    .container { max-width: 1440px; margin: 28px auto; padding: 0 24px; }
    .metrics-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 18px; margin-bottom: 28px; }
    .metric-card { background: #fff; border-radius: 10px; padding: 22px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .metric-title { font-size: 12px; font-weight: 600; color: #6b7280; text-transform: uppercase; margin-bottom: 6px; letter-spacing: 0.05em; }
    .metric-val { font-size: 26px; font-weight: 800; color: #0D35A5; }
    .nav-tabs { display: flex; gap: 10px; margin-bottom: 24px; border-bottom: 2px solid #e5e7eb; padding-bottom: 12px; }
    .nav-tab-btn { background: #fff; border: 1px solid #d1d5db; border-radius: 6px; padding: 10px 20px; font-size: 14px; font-weight: 600; cursor: pointer; color: #4b5563; }
    .nav-tab-btn.active { background: #0D35A5; color: #fff; border-color: #0D35A5; }
    .card { background: #fff; border-radius: 10px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,0.05); margin-bottom: 28px; overflow: hidden; }
    .card-header { padding: 18px 24px; border-bottom: 1px solid #e5e7eb; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .card-title { font-size: 16px; font-weight: 700; color: #111827; margin: 0; }
    .card-actions { display: flex; gap: 10px; align-items: center; }
    .btn { padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid transparent; display: inline-flex; align-items: center; gap: 6px; text-decoration: none; }
    .btn-primary { background: #0D35A5; color: #fff; }
    .btn-primary:hover { background: #082470; }
    .btn-secondary { background: #fff; border-color: #d1d5db; color: #374151; }
    .btn-secondary:hover { background: #f9fafb; border-color: #9ca3af; }
    .btn-success { background: #10B981; color: #fff; }
    .btn-success:hover { background: #059669; }
    .btn-danger { background: #EF4444; color: #fff; }
    .btn-danger:hover { background: #dc2626; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; text-align: left; }
    th { background: #f9fafb; color: #4b5563; font-weight: 600; padding: 12px 18px; border-bottom: 1px solid #e5e7eb; }
    td { padding: 14px 18px; border-bottom: 1px solid #f3f4f6; color: #374151; vertical-align: middle; }
    tr:hover td { background: #fafafa; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; }
    .badge-review { background: #fef3c7; color: #92400e; }
    .badge-success { background: #d1fae5; color: #065f46; }
    .badge-blue { background: #dbeafe; color: #1e40af; }
    .badge-red { background: #fee2e2; color: #991b1b; }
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
        <div class="metric-val" id="metric-skus">${products.length}</div>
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

    <!-- Product Management Card -->
    <div class="card" id="catalog-section">
      <div class="card-header">
        <div>
          <h3 class="card-title">&#128230; Product Catalog & Inventory Customization</h3>
          <span style="font-size:12px;color:#6b7280;">Manage SKUs, update prices, inventory levels, and bulk import/export CSV.</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-primary" onclick="openAddProductModal()">+ Add New Hardware SKU</button>
          <button class="btn btn-success" onclick="document.getElementById('csv-file-input').click()">&#128228; Import Catalog CSV</button>
          <a href="/api/products/export" class="btn btn-secondary">&#128229; Export CSV</a>
          <input type="file" id="csv-file-input" accept=".csv" style="display:none;" onchange="handleCsvUpload(event)">
        </div>
      </div>

      <div style="padding:14px 24px;background:#f9fafb;border-bottom:1px solid #e5e7eb;display:flex;gap:14px;align-items:center;">
        <input type="text" id="admin-search-input" placeholder="Search by SKU, brand, or title..." oninput="filterAdminProducts()" style="padding:8px 12px;border:1px solid #d1d5db;border-radius:6px;width:320px;font-size:13px;">
        <select id="admin-cat-filter" onchange="filterAdminProducts()" style="padding:8px 12px;border:1px solid #d1d5db;border-radius:6px;font-size:13px;">
          <option value="all">All Hardware Categories</option>
          <option value="networking-and-connectivity-solutions">Networking & Connectivity</option>
          <option value="computers">Computers & Laptops</option>
          <option value="monitors-displays">Monitors & Displays</option>
          <option value="servers-and-server-management">Servers & Infrastructure</option>
          <option value="ups-power-supplies">Power & UPS</option>
          <option value="storage-memory">Storage & Memory</option>
          <option value="printers-copiers-fax-machines">Printers & Supplies</option>
          <option value="communications-1">Communications & Collaboration</option>
          <option value="computer-accessories">Accessories</option>
        </select>
        <span id="admin-products-count" style="font-size:13px;font-weight:600;color:#6b7280;margin-left:auto;">Showing ${products.length} Products</span>
      </div>

      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>SKU / Part #</th>
              <th>Image</th>
              <th>Product Title & Specs</th>
              <th>Brand</th>
              <th>Category</th>
              <th>Price ($)</th>
              <th>Stock</th>
              <th>Inventory</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody id="admin-products-tbody">
            ${products.map(p => `
              <tr data-sku="${p.sku.toLowerCase()}" data-cat="${p.category}" data-brand="${p.brand.toLowerCase()}" data-title="${p.title.toLowerCase()}">
                <td><strong style="color:#0D35A5;">${p.sku}</strong></td>
                <td><img src="${p.image}" alt="" style="width:40px;height:40px;object-fit:contain;background:#fff;border:1px solid #e5e7eb;border-radius:4px;" onerror="this.src='/assets/images/image_48.png'"></td>
                <td style="max-width:340px;">
                  <div style="font-weight:600;line-height:1.3;margin-bottom:2px;">${p.title}</div>
                  <small style="color:#6b7280;">${p.specs || ''}</small>
                </td>
                <td><span style="font-weight:600;">${p.brand}</span></td>
                <td><small style="color:#4b5563;">${p.subcategory || p.category}</small></td>
                <td>
                  <input type="number" step="0.01" value="${p.price}" onchange="quickUpdatePrice('${p.id}', this.value)" style="width:85px;padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;font-weight:700;color:#0D35A5;">
                </td>
                <td>
                  <select onchange="quickUpdateStock('${p.id}', this.value)" style="padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;font-size:11px;font-weight:700;">
                    <option value="IN STOCK" ${p.stock === 'IN STOCK' ? 'selected' : ''}>IN STOCK</option>
                    <option value="FACTORY SEALED" ${p.stock === 'FACTORY SEALED' ? 'selected' : ''}>FACTORY SEALED</option>
                    <option value="LOW STOCK" ${p.stock === 'LOW STOCK' ? 'selected' : ''}>LOW STOCK</option>
                    <option value="OUT OF STOCK" ${p.stock === 'OUT OF STOCK' ? 'selected' : ''}>OUT OF STOCK</option>
                  </select>
                </td>
                <td>
                  <input type="number" value="${p.inventory || 10}" onchange="quickUpdateInventory('${p.id}', this.value)" style="width:60px;padding:4px 6px;border:1px solid #d1d5db;border-radius:4px;text-align:center;">
                </td>
                <td>
                  <button class="btn btn-danger" style="padding:4px 8px;font-size:11px;" onclick="deleteProduct('${p.id}', '${p.sku}')">Delete</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- RFQs / BOM Uploads Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent RFQs & Bill of Materials (BOM) Inquiries</h3>
        <span class="badge badge-blue">${quotes.length} Total RFQs</span>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Quote ID</th>
              <th>Date</th>
              <th>Company & Contact</th>
              <th>Hardware Specifications / BOM Inquiry</th>
              <th>Attachment</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${quotes.map(q => `
              <tr>
                <td><strong>${q.id}</strong></td>
                <td>${new Date(q.createdAt).toLocaleString()}</td>
                <td>
                  <strong>${q.company}</strong><br>
                  ${q.name}<br>
                  <a href="mailto:${q.email}" style="color:#0D35A5;">${q.email}</a><br>
                  <small>${q.phone}</small>
                </td>
                <td style="max-width:380px;">${q.details || 'Standard RFQ list'}</td>
                <td>
                  ${q.fileName ? `<a href="/uploads/${q.fileName}" target="_blank" style="color:#0D35A5;font-weight:600;">&#128196; ${q.fileName}</a>` : '<span style="color:#9ca3af;">None</span>'}
                </td>
                <td><span class="badge badge-review">${q.status || 'In Review'}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Orders Table -->
    <div class="card">
      <div class="card-header">
        <h3 class="card-title">Recent Enterprise Orders & Checkouts</h3>
        <span class="badge badge-success">${orders.length} Orders</span>
      </div>
      <div style="overflow-x:auto;">
        <table>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Customer</th>
              <th>PO Number & Terms</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${orders.map(o => `
              <tr>
                <td><strong>${o.id}</strong></td>
                <td>${new Date(o.createdAt).toLocaleString()}</td>
                <td>
                  <strong>${o.customer.company}</strong><br>
                  ${o.customer.name} (${o.customer.email})
                </td>
                <td>
                  <strong>${o.poNumber || 'Net 30'}</strong><br>
                  <small>${o.paymentMethod}</small>
                </td>
                <td>
                  ${(o.items || []).map(i => `${i.quantity}x ${i.title.slice(0, 35)}... ($${i.price})`).join('<br>')}
                </td>
                <td style="font-weight:700;color:#0D35A5;">$${(o.total || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</td>
                <td><span class="badge badge-success">${o.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- Add Product Modal -->
  <div class="modal-overlay" id="add-product-modal">
    <div class="modal-box">
      <h3>Add New Enterprise Hardware SKU</h3>
      <form onsubmit="submitNewProduct(event)">
        <div class="form-group">
          <label>Manufacturer Part Number (SKU) *</label>
          <input type="text" name="sku" required placeholder="e.g. C9300-24T-A">
        </div>
        <div class="form-group">
          <label>Brand / OEM *</label>
          <input type="text" name="brand" required placeholder="e.g. Cisco, Dell, HPE, APC">
        </div>
        <div class="form-group">
          <label>Product Title *</label>
          <input type="text" name="title" required placeholder="Full technical product title">
        </div>
        <div class="form-group">
          <label>Category *</label>
          <select name="category" required>
            <option value="networking-and-connectivity-solutions">Networking & Connectivity</option>
            <option value="computers">Computers & Laptops</option>
            <option value="monitors-displays">Monitors & Displays</option>
            <option value="servers-and-server-management">Servers & Infrastructure</option>
            <option value="ups-power-supplies">Power & UPS</option>
            <option value="storage-memory">Storage & Memory</option>
            <option value="printers-copiers-fax-machines">Printers & Supplies</option>
            <option value="communications-1">Communications & Collaboration</option>
            <option value="computer-accessories">Accessories</option>
          </select>
        </div>
        <div class="form-group">
          <label>Subcategory</label>
          <input type="text" name="subcategory" placeholder="e.g. Network Switches, Rack Servers">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group">
            <label>Price ($) *</label>
            <input type="number" step="0.01" name="price" required placeholder="e.g. 1250.00">
          </div>
          <div class="form-group">
            <label>Compare Price ($)</label>
            <input type="number" step="0.01" name="comparePrice" placeholder="e.g. 1500.00">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group">
            <label>Stock Status</label>
            <select name="stock">
              <option value="IN STOCK">IN STOCK</option>
              <option value="FACTORY SEALED">FACTORY SEALED</option>
              <option value="LOW STOCK">LOW STOCK</option>
              <option value="OUT OF STOCK">OUT OF STOCK</option>
            </select>
          </div>
          <div class="form-group">
            <label>Initial Inventory Qty</label>
            <input type="number" name="inventory" value="10">
          </div>
        </div>
        <div class="form-group">
          <label>Technical Specifications Summary</label>
          <textarea name="specs" rows="2" placeholder="e.g. 24x 1G Ports | Layer 3 | 100G Uplinks | Redundant PSU"></textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:20px;">
          <button type="button" class="btn btn-secondary" onclick="closeAddProductModal()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save to Catalog</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    function openAddProductModal() {
      document.getElementById('add-product-modal').classList.add('active');
    }
    function closeAddProductModal() {
      document.getElementById('add-product-modal').classList.remove('active');
    }

    async function submitNewProduct(e) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const result = await res.json();
      if (result.success) {
        alert('Product added successfully!');
        window.location.reload();
      } else {
        alert(result.error || 'Failed to add product');
      }
    }

    async function quickUpdatePrice(id, newPrice) {
      const res = await fetch('/api/products/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, price: newPrice })
      });
      const r = await res.json();
      if (!r.success) alert('Update failed');
    }

    async function quickUpdateStock(id, newStock) {
      const res = await fetch('/api/products/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, stock: newStock })
      });
      const r = await res.json();
      if (!r.success) alert('Update failed');
    }

    async function quickUpdateInventory(id, newInv) {
      const res = await fetch('/api/products/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, inventory: newInv })
      });
      const r = await res.json();
      if (!r.success) alert('Update failed');
    }

    async function deleteProduct(id, sku) {
      if (!confirm('Are you sure you want to delete SKU ' + sku + '?')) return;
      const res = await fetch('/api/products/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, sku })
      });
      const r = await res.json();
      if (r.success) {
        window.location.reload();
      } else {
        alert(r.error || 'Delete failed');
      }
    }

    function handleCsvUpload(e) {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async function(evt) {
        const text = evt.target.result;
        const res = await fetch('/api/products/import', {
          method: 'POST',
          headers: { 'Content-Type': 'text/csv' },
          body: text
        });
        const r = await res.json();
        if (r.success) {
          alert('CSV Import Completed! Added: ' + r.created + ', Updated: ' + r.updated);
          window.location.reload();
        } else {
          alert(r.error || 'CSV import failed');
        }
      };
      reader.readAsText(file);
    }

    function filterAdminProducts() {
      const q = document.getElementById('admin-search-input').value.toLowerCase();
      const cat = document.getElementById('admin-cat-filter').value;
      const rows = document.querySelectorAll('#admin-products-tbody tr');
      let visible = 0;

      rows.forEach(tr => {
        const rowSku = tr.dataset.sku;
        const rowBrand = tr.dataset.brand;
        const rowTitle = tr.dataset.title;
        const rowCat = tr.dataset.cat;

        const matchesQuery = !q || rowSku.includes(q) || rowBrand.includes(q) || rowTitle.includes(q);
        const matchesCat = cat === 'all' || rowCat === cat;

        if (matchesQuery && matchesCat) {
          tr.style.display = '';
          visible++;
        } else {
          tr.style.display = 'none';
        }
      });
      document.getElementById('admin-products-count').textContent = 'Showing ' + visible + ' Products';
    }
  </script>
</body>
</html>`;
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(adminHtml);
    return;
  }

  // ==========================================
  // STATIC ASSETS & SPA ROUTING
  // ==========================================

  
  // Branding Assets (/branding/* -> public/branding/*)
  if (pathname.startsWith('/branding/')) {
    const relFile = pathname.replace('/branding/', '').split('?')[0];
    const brandPath = path.join(__dirname, 'public', 'branding', relFile);
    if (fs.existsSync(brandPath) && fs.statSync(brandPath).isFile()) {
      const ext = path.extname(brandPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(brandPath).pipe(res);
      return;
    }
  }

  // Public folder assets (/public/* -> public/*)
  if (pathname.startsWith('/public/')) {
    const relFile = pathname.replace('/public/', '').split('?')[0];
    const pubPath = path.join(__dirname, 'public', relFile);
    if (fs.existsSync(pubPath) && fs.statSync(pubPath).isFile()) {
      const ext = path.extname(pubPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(pubPath).pipe(res);
      return;
    }
  }

  // Favicons & Root Manifest fallback to public/
  const rootBrandFiles = [
    '/favicon.ico',
    '/favicon.svg',
    '/site.webmanifest',
    '/apple-touch-icon.png',
    '/android-chrome-192x192.png',
    '/android-chrome-512x512.png',
    '/favicon-16x16.png',
    '/favicon-32x32.png'
  ];
  if (rootBrandFiles.includes(pathname)) {
    const pubCandidate = path.join(__dirname, 'public', pathname.slice(1));
    if (fs.existsSync(pubCandidate) && fs.statSync(pubCandidate).isFile()) {
      const ext = path.extname(pubCandidate).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(pubCandidate).pipe(res);
      return;
    }
  }

  // Asset Requests: Handle ANY request containing /assets/
  if (pathname.includes('/assets/')) {
    const assetsIdx = pathname.indexOf('/assets/');
    const relativeAsset = pathname.substring(assetsIdx + '/assets/'.length).split('?')[0];
    const assetPath = path.join(__dirname, 'assets', relativeAsset);

    if (fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
      const ext = path.extname(assetPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*'
      });
      fs.createReadStream(assetPath).pipe(res);
      return;
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end(`Asset not found: ${pathname}`);
      return;
    }
  }

  // Static files in root
  if (pathname === '/' || pathname === '' || pathname === '/index.html') {
    const indexPath = path.join(__dirname, 'index.html');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*'
    });
    fs.createReadStream(indexPath).pipe(res);
    return;
  }

  const directPath = path.join(__dirname, pathname.slice(1));
  if (fs.existsSync(directPath) && fs.statSync(directPath).isFile()) {
    const ext = path.extname(directPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(directPath).pipe(res);
    return;
  }

  // Fallback to index.html for SPA routes (collections, products, pages, cart)
  const indexPath = path.join(__dirname, 'index.html');
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
    'Access-Control-Allow-Origin': '*'
  });
  fs.createReadStream(indexPath).pipe(res);
}

const server = http.createServer(requestHandler);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`[BACKEND ACTIVE] Doventra Solution full-stack server running at http://localhost:${PORT}`);
    console.log(`[ADMIN PORTAL] Access operations & catalog management portal at http://localhost:${PORT}/admin`);
  });
}

module.exports = requestHandler;
