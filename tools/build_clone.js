const fs = require('fs');
const path = require('path');

console.log('Building clone of buyitsolutions.com...');

let html = fs.readFileSync('homepage.html', 'utf8');

// 1. Replace CSS links with local assets
html = html.replace(/href=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/assets\/base\.css[^"']*["']/gi, 'href="assets/css/base.css"');
html = html.replace(/href=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/assets\/header-section\.css[^"']*["']/gi, 'href="assets/css/header-section.css"');
html = html.replace(/href=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/assets\/mega-menu\.css[^"']*["']/gi, 'href="assets/css/mega-menu.css"');
html = html.replace(/href=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/assets\/overflow-list\.css[^"']*["']/gi, 'href="assets/css/overflow-list.css"');
html = html.replace(/href=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/compiled_assets\/styles\.css[^"']*["']/gi, 'href="assets/css/compiled_styles.css"');
html = html.replace(/href=["'][^"']*cart-drawer\.css[^"']*["']/gi, 'href="assets/css/cart-drawer.css"');

// 2. Replace all image URLs with local downloaded assets
const localImages = new Set(fs.readdirSync('assets/images'));

html = html.replace(/((?:https?:)?\/\/(?:buyitsolutions\.com|cdn\.shopify\.com)\/[^"'?#<>\s]+\/([a-zA-Z0-9_\-\.]+\.(?:png|jpg|jpeg|svg|webp)))(?:[?][^"'\s<>]*)?/gi, (match, fullUrl, fileName) => {
  if (localImages.has(fileName)) {
    return 'assets/images/' + fileName;
  }
  return match;
});

// Also replace any srcset attributes that might have full shopify urls
html = html.replace(/srcset=["']([^"']+)["']/gi, (match, srcsetVal) => {
  const parts = srcsetVal.split(',').map(part => {
    return part.replace(/((?:https?:)?\/\/(?:buyitsolutions\.com|cdn\.shopify\.com)\/[^"'?#<>\s]+\/([a-zA-Z0-9_\-\.]+\.(?:png|jpg|jpeg|svg|webp)))(?:[?][^"'\s<>]*)?/gi, (m, u, fn) => {
      if (localImages.has(fn)) return 'assets/images/' + fn;
      return m;
    });
  });
  return `srcset="${parts.join(',')}"`;
});

// 3. Remove external tracking/analytics scripts that try to reach shopify/trekkie/cloudflare nel
html = html.replace(/<script[^>]*src=["'][^"']*(?:trekkie|shopify-analytics|boomerang|shop-analytics|doubleclick|googletagmanager|tawk\.to)[^"']*["'][^>]*><\/script>/gi, '');

// 4. Inject Google Fonts for Inter and Source Sans Pro
const fontLink = `
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Source+Sans+3:ital,wght@0,300;0,400;0,600;0,700;1,400&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/custom-enhancements.css">
`;
html = html.replace('</head>', fontLink + '\n</head>');

// 5. Inject app.js before </body>
const appScript = `
  <script src="assets/js/app.js"></script>
`;
html = html.replace('</body>', appScript + '\n</body>');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully generated index.html (size:', html.length, 'bytes)');
