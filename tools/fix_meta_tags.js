const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Find from <meta charset="utf-8"> to </head> or through the OG tags
const ogBlockRegex = /<meta\s+property="og:site_name"[\s\S]*?<meta\s+name="twitter:description"[\s\S]*?>/i;

const officialMeta = `<meta property="og:site_name" content="DoventraSolution">
<meta property="og:url" content="https://doventrasolution.com/">
<meta property="og:title" content="DoventraSolution | Enterprise IT Hardware & Procurement">
<meta property="og:type" content="website">
<meta property="og:description" content="Enterprise IT hardware, servers, workstations, storage and networking solutions for businesses.">
<meta property="og:image" content="https://doventrasolution.com/branding/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@DoventraSolution">
<meta name="twitter:title" content="DoventraSolution | Enterprise IT Hardware & Procurement">
<meta name="twitter:description" content="Enterprise IT hardware, servers, workstations, storage and networking solutions for businesses.">
<meta name="twitter:image" content="https://doventrasolution.com/branding/og-image.png">`;

if (html.match(ogBlockRegex)) {
  html = html.replace(ogBlockRegex, officialMeta);
} else {
  // Replace single tags if separate
  html = html.replace(/<meta\s+property="og:title"[\s\S]*?>/i, '<meta property="og:title" content="DoventraSolution | Enterprise IT Hardware & Procurement">');
  html = html.replace(/<meta\s+property="og:site_name"[\s\S]*?>/i, '<meta property="og:site_name" content="DoventraSolution">');
}

// Ensure theme-color is set
html = html.replace(/<meta\s+name="theme-color"\s+content=""\s*>/i, '<meta name="theme-color" content="#353FA3">');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Fixed Open Graph & Twitter meta tags in index.html!');
