const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const idx = html.indexOf('mega-menu-wrapper');
console.log('mega-menu-wrapper index:', idx);
if (idx !== -1) {
  console.log(html.slice(idx - 50, idx + 800));
}
