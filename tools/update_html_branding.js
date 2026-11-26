const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update Title & Meta
const titleRegex = /<title>[\s\S]*?<\/title>/i;
if (html.match(titleRegex)) {
  html = html.replace(titleRegex, '<title>DoventraSolution | Enterprise IT Hardware & Procurement</title>');
}

// 2. Favicons & Manifest in <head>
const oldFaviconTag = /<link[^>]*rel=["']icon["'][^>]*>/gi;
html = html.replace(oldFaviconTag, '');

const brandHeadTags = `
    <!-- DoventraSolution Official Brand Favicons & Manifest -->
    <link rel="icon" type="image/svg+xml" href="/branding/favicon.svg">
    <link rel="icon" type="image/png" sizes="32x32" href="/branding/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="/branding/favicon-16x16.png">
    <link rel="shortcut icon" href="/favicon.ico">
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
    <link rel="manifest" href="/site.webmanifest">
    <meta name="theme-color" content="#353FA3">
`;

if (!html.includes('branding/favicon.svg')) {
  html = html.replace('<base href="/">', '<base href="/">\n' + brandHeadTags);
}

// 3. Open Graph & Twitter metadata
html = html.replace(/<meta property="og:title"[^>]*>/gi, '<meta property="og:title" content="DoventraSolution | Enterprise IT Hardware & Procurement">');
html = html.replace(/<meta property="og:site_name"[^>]*>/gi, '<meta property="og:site_name" content="DoventraSolution">');
html = html.replace(/<meta property="og:description"[^>]*>/gi, '<meta property="og:description" content="Enterprise IT hardware, servers, workstations, storage and networking solutions for businesses.">');
html = html.replace(/<meta name="description"[^>]*>/gi, '<meta name="description" content="Enterprise IT hardware, servers, workstations, storage and networking solutions for businesses.">');

if (!html.includes('property="og:image"')) {
  html = html.replace('<meta property="og:title"', '<meta property="og:image" content="https://doventrasolution.com/branding/og-image.png">\n    <meta property="og:image:width" content="1200">\n    <meta property="og:image:height" content="630">\n    <meta property="og:title"');
} else {
  html = html.replace(/<meta property="og:image"[^>]*>/gi, '<meta property="og:image" content="https://doventrasolution.com/branding/og-image.png">');
}

if (!html.includes('name="twitter:image"')) {
  html = html.replace('<meta name="twitter:card"', '<meta name="twitter:image" content="https://doventrasolution.com/branding/og-image.png">\n    <meta name="twitter:card"');
} else {
  html = html.replace(/<meta name="twitter:image"[^>]*>/gi, '<meta name="twitter:image" content="https://doventrasolution.com/branding/og-image.png">');
}

// 4. Header Logo
const oldHeaderLogo = /<div class="header-logo">[\s\S]*?<\/div>[\s]*<!-- Search Bar -->/;
const newHeaderLogo = `<div class="header-logo">
          <a href="/" class="logo-link" aria-label="DoventraSolution">
            <img
              src="/branding/logo-horizontal.svg"
              alt="DoventraSolution"
              width="195"
              height="40"
              loading="eager"
              class="logo-image"
            >
          </a>
        </div>

        <!-- Search Bar -->`;

html = html.replace(oldHeaderLogo, newHeaderLogo);

// 5. Footer Logo
const oldFooterImg = /<img src="\/assets\/images\/Group_83\.svg"[\s\S]*?>/;
const newFooterImg = `<img src="/branding/logo-dark.svg" alt="DoventraSolution" width="200" height="41" class="footer-brand-logo" style="max-width:200px; height:auto; display:block;">`;
html = html.replace(oldFooterImg, newFooterImg);

// 6. Mobile Drawer Header Brand Icon
const oldDrawerHeader = /<div class="mobile-drawer-header">[\s\S]*?<span class="mobile-drawer-title">Menu<\/span>/;
const newDrawerHeader = `<div class="mobile-drawer-header">
    <div style="display:flex;align-items:center;gap:10px;">
      <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:28px;height:auto;" />
      <span class="mobile-drawer-title" style="font-weight:700;letter-spacing:-0.3px;color:#111827;">DoventraSolution</span>
    </div>`;
html = html.replace(oldDrawerHeader, newDrawerHeader);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully updated index.html with new DoventraSolution branding!');
