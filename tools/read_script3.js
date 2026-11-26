const fs = require('fs');
const headerHtml = fs.readFileSync('sections_dump/header_section_rJtVMA.html', 'utf8');
const scripts = [...headerHtml.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)].map(m => m[1].trim());

console.log('Script 3 full:');
console.log(scripts[2]);
