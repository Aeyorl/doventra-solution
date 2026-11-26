const fs = require('fs');

console.log('Fixing asset paths and base href in index.html...');

let html = fs.readFileSync('index.html', 'utf8');

// Ensure <base href="/"> is in <head>
if (!html.includes('<base href="/">')) {
  html = html.replace(/<head[^>]*>/i, '$&\n    <base href="/">');
}

// Replace all href="assets/ and src="assets/ with /assets/
html = html.replace(/(href|src)=["']assets\//gi, '$1="/assets/');
html = html.replace(/(href|src)=["'](?:\.\/)?assets\//gi, '$1="/assets/');

fs.writeFileSync('index.html', html, 'utf8');
console.log('Updated index.html with absolute /assets/ paths and <base href="/">');
