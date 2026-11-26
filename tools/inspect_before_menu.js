const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('mega-menu-wrapper');
console.log(html.slice(idx - 300, idx + 50));
