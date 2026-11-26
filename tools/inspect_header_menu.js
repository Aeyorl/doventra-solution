const fs = require('fs');
const content = fs.readFileSync('sections_dump/header_section_rJtVMA.html', 'utf8');

// Find all top-level category menu items
const navMatches = [...content.matchAll(/<details\s+class="mega-menu"[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>/gi)];
console.log('Mega menu summaries count:', navMatches.length);
navMatches.forEach((m, idx) => {
  const text = m[1].replace(/<[^>]+>/g, '').trim();
  console.log(`Menu ${idx + 1}: ${text}`);
});

// Also check all links in header
const links = [...content.matchAll(/<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
  .map(m => ({ href: m[1], text: m[2].replace(/<[^>]+>/g, '').trim() }))
  .filter(l => l.text.length > 0 && !l.href.startsWith('#'));

console.log('Header total links:', links.length);
const categoriesMap = {};
let currentCat = 'General';
links.forEach(l => {
  if (l.text.length > 50) return;
  if (!categoriesMap[currentCat]) categoriesMap[currentCat] = [];
  categoriesMap[currentCat].push(l);
});

// Let's inspect the categories and subcategories
const catHeaders = [...content.matchAll(/class="[^"]*mega-menu__heading[^"]*"[^>]*>([\s\S]*?)<\/[a-z0-9]+>/gi)]
  .map(m => m[1].replace(/<[^>]+>/g, '').trim());
console.log('Mega menu sub-headings count:', catHeaders.length);
console.log('Sample sub-headings:', catHeaders.slice(0, 20));
