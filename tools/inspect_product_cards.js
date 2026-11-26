const fs = require('fs');

const html = fs.readFileSync('sections_dump/products_collection_section_r4RRaK.html', 'utf8');

// Find classes on articles or cards
const cardMatches = [...html.matchAll(/<article[^>]*class="([^"]*)"[^>]*>([\s\S]*?)<\/article>/gi)];
console.log('Article tags found:', cardMatches.length);
if (cardMatches.length === 0) {
  // Try product item div
  const divCards = [...html.matchAll(/<div[^>]*class="([^"]*product[^"]*)"[^>]*>/gi)].map(m => m[1]);
  console.log('Product divs classes:', [...new Set(divCards)]);
} else {
  console.log('Article classes:', cardMatches[0][1]);
  console.log('Article 1 snippet:', cardMatches[0][2].slice(0, 400).replace(/\s+/g, ' '));
}

// Find all <a> links to /products/
const productLinks = [...html.matchAll(/<a[^>]+href="(\/products\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
  .map(m => ({ href: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() }))
  .filter(p => p.text.length > 5);

console.log('Product links count:', productLinks.length);
productLinks.forEach(p => console.log(' ->', p.text, p.href));
