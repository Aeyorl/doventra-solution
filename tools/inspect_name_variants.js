const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

const regex = /(?:buy\s*it\s*solutions?(?:\s*inc\.?)?|buyitsolutions(?:\.com)?|buyit)/gi;
let match;
const found = new Set();
while ((match = regex.exec(html)) !== null) {
  found.add(match[0]);
}

console.log('Unique match variants found in index.html:');
found.forEach(v => console.log('  ', JSON.stringify(v)));
