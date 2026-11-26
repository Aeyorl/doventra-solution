const fs = require('fs');
const content = fs.readFileSync('sections_dump/header_section_rJtVMA.html', 'utf8');

// Find navigation tags or classes
const navTags = [...content.matchAll(/<nav[^>]*>([\s\S]*?)<\/nav>/gi)];
console.log('Nav tags count:', navTags.length);

for (let i = 0; i < navTags.length; i++) {
  console.log(`Nav ${i}:`, navTags[i][0].slice(0, 300));
}

// Find ul / li structure
const uls = [...content.matchAll(/<ul[^>]*class="([^"]*)"[^>]*>/gi)].map(m => m[1]);
console.log('UL classes:', [...new Set(uls)]);
