const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find all collection links
const colMatches = [...html.matchAll(/href="(\/collections\/[^"]+)"/gi)].map(m => m[1]);
const uniqueCols = [...new Set(colMatches)];
console.log('Unique collection URLs in index.html:', uniqueCols.length);
uniqueCols.slice(0, 30).forEach(u => console.log(' ', u));
