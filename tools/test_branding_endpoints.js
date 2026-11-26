const http = require('http');

const endpoints = [
  { url: 'http://localhost:3000/', expectedType: 'text/html' },
  { url: 'http://localhost:3000/admin', expectedType: 'text/html' },
  { url: 'http://localhost:3000/branding/logo-horizontal.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/branding/logo-horizontal.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/branding/logo-stacked.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/branding/logo-dark.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/branding/logo-light.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/branding/brand-icon.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/branding/og-image.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/favicon.ico', expectedType: 'image/x-icon' },
  { url: 'http://localhost:3000/favicon.svg', expectedType: 'image/svg+xml' },
  { url: 'http://localhost:3000/favicon-16x16.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/favicon-32x32.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/apple-touch-icon.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/android-chrome-192x192.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/android-chrome-512x512.png', expectedType: 'image/png' },
  { url: 'http://localhost:3000/site.webmanifest', expectedType: 'application/manifest+json' }
];

async function runTests() {
  let passed = 0;
  let failed = 0;

  for (const ep of endpoints) {
    await new Promise((resolve) => {
      http.get(ep.url, (res) => {
        const ct = res.headers['content-type'] || '';
        const isOk = res.statusCode === 200 && ct.includes(ep.expectedType);
        if (isOk) {
          console.log(`[PASS] ${ep.url} -> ${res.statusCode} (${ct})`);
          passed++;
        } else {
          console.error(`[FAIL] ${ep.url} -> ${res.statusCode} (${ct}, expected: ${ep.expectedType})`);
          failed++;
        }
        res.resume();
        resolve();
      }).on('error', (err) => {
        console.error(`[ERROR] ${ep.url} -> ${err.message}`);
        failed++;
        resolve();
      });
    });
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed out of ${endpoints.length} endpoints.`);
  process.exit(failed > 0 ? 1 : 0);
}

runTests();
