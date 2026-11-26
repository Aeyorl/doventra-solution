const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

// Find all img tags and src/srcset
const imgMatches = [...html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
console.log('Total img src found:', imgMatches.length);

// Let's filter unique image hosts / patterns
const uniqueImgs = [...new Set(imgMatches)];
console.log('Unique img src count:', uniqueImgs.length);
console.log('\nSample images:');
uniqueImgs.slice(0, 25).forEach(img => console.log(' ', img));

// Check categories / navigation links
const navLinks = [...html.matchAll(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
  .map(m => ({ href: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() }))
  .filter(l => l.text.length > 0 && !l.href.startsWith('#') && !l.href.startsWith('javascript'));

console.log('\nTotal links found:', navLinks.length);
const uniqueLinks = [];
const seen = new Set();
for (const l of navLinks) {
  const key = l.href + '::' + l.text;
  if (!seen.has(key)) {
    seen.add(key);
    uniqueLinks.push(l);
  }
}
console.log('Unique link count:', uniqueLinks.length);
console.log('Sample links:');
uniqueLinks.slice(0, 30).forEach(l => console.log(`  [${l.text}] -> ${l.href}`));
