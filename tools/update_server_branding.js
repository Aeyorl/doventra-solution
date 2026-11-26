const fs = require('fs');

let serverCode = fs.readFileSync('server.js', 'utf8');

// 1. Update MIME_TYPES
if (!serverCode.includes('.webmanifest')) {
  serverCode = serverCode.replace(
    "'.csv': 'text/csv; charset=utf-8'",
    "'.csv': 'text/csv; charset=utf-8',\n  '.webmanifest': 'application/manifest+json',\n  '.xml': 'application/xml'"
  );
}

// 2. Update Admin Header to show Logo
const oldAdminHeader = "<h1>&#128187; Doventra Solution &bull; Operations & Inventory Management</h1>";
const newAdminHeader = "<h1><img src=\"/branding/logo-horizontal.svg\" alt=\"DoventraSolution\" style=\"height:36px; vertical-align:middle; margin-right:14px; display:inline-block; background:#fff; padding:4px 8px; border-radius:6px;\"> Operations &amp; Inventory Management</h1>";
if (serverCode.includes(oldAdminHeader)) {
  serverCode = serverCode.replace(oldAdminHeader, newAdminHeader);
}

// 3. Static routing for /branding/ and root icons before generic directPath
const brandingHandler = `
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
`;

if (!serverCode.includes('Branding Assets (/branding/*')) {
  serverCode = serverCode.replace(
    '// Asset Requests: Handle ANY request containing /assets/',
    brandingHandler + '\n  // Asset Requests: Handle ANY request containing /assets/'
  );
}

fs.writeFileSync('server.js', serverCode, 'utf8');
console.log('Successfully updated server.js with branding routes & admin logo!');
