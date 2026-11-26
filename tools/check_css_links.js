const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const linkMatches = [...html.matchAll(/<link[^>]+>/gi)].map(m => m[0]);
console.log('All link tags:');
linkMatches.forEach(l => {
  if (l.includes('.css')) console.log(l);
});
