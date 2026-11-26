const fs = require('fs');

const headerHtml = fs.readFileSync('sections_dump/header_section_rJtVMA.html', 'utf8');

// Find all script tags in header section
const scripts = [...headerHtml.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)].map(m => m[1].trim());

console.log('Header inline scripts count:', scripts.length);
scripts.forEach((s, idx) => {
  console.log(`Script ${idx + 1} (${s.length} bytes):`);
  console.log(s.slice(0, 200).replace(/\s+/g, ' '));
});
