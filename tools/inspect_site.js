const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

console.log('Title match:', html.match(/<title>([^<]*)<\/title>/i)?.[1]);

// Check theme name
const themeNameMatch = html.match(/"name":\s*"([^"]+)",\s*"role":\s*"main"/i) || 
                       html.match(/Shopify\.theme\s*=\s*({[^}]+})/i) ||
                       html.match(/"theme_name":\s*"([^"]+)"/i);
console.log('Theme info:', themeNameMatch ? themeNameMatch[0] : 'not found directly');

// Find all CSS stylesheets
const cssMatches = [...html.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]*href=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
console.log('CSS files count:', cssMatches.length);
cssMatches.forEach(c => console.log(' CSS:', c));

// Also check preload styles
const preloadCss = [...html.matchAll(/<link[^>]+as=["']style["'][^>]*href=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
console.log('Preload CSS count:', preloadCss.length);
preloadCss.forEach(c => console.log(' Preload CSS:', c));

// Find sections rendered (Shopify renders sections with id like shopify-section-...)
const sectionMatches = [...html.matchAll(/id=["'](shopify-section-[^"']+)["']/gi)].map(m => m[1]);
console.log('Shopify sections count:', sectionMatches.length);
sectionMatches.forEach(s => console.log(' Section:', s));

// Check color palette / CSS variables in HTML
const styleTags = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]);
console.log('Style tags count:', styleTags.length);

// Let's look for root variables in style tags
for (const st of styleTags) {
  if (st.includes(':root') || st.includes('--color') || st.includes('--font')) {
    console.log('Found root style block (snippet):', st.slice(0, 500));
    break;
  }
}
