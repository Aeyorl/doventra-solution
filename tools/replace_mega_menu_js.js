const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// Replace remote mega-menu.js link with local /assets/js/mega-menu.js
html = html.replace(/src=["'](?:\/\/buyitsolutions\.com)?\/cdn\/shop\/t\/15\/assets\/mega-menu\.js[^"']*["']/gi, 'src="/assets/js/mega-menu.js"');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Replaced mega-menu.js with local /assets/js/mega-menu.js');
