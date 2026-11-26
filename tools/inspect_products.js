const fs = require('fs');

const html = fs.readFileSync('sections_dump/products_collection_section_r4RRaK.html', 'utf8');

// Find all product cards or items
const titles = [...html.matchAll(/<h3[^>]*class="[^"]*product-card__title[^"]*"[^>]*>([\s\S]*?)<\/h3>/gi)]
  .map(m => m[1].replace(/<[^>]+>/g, '').trim());

console.log('Product titles found:', titles.length);
titles.forEach((t, i) => console.log(` Product ${i + 1}: ${t}`));

// Find prices
const prices = [...html.matchAll(/class="[^"]*price[^"]*"[^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi)]
  .map(m => m[1].replace(/<[^>]+>/g, '').trim())
  .filter(p => p.includes('$'));

console.log('Sample prices:', prices.slice(0, 10));
