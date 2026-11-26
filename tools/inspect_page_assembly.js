const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

console.log('HTML size:', html.length);

// Let's see how <head> is structured
const headMatch = html.match(/<head[\s\S]*?<\/head>/i);
console.log('Head length:', headMatch ? headMatch[0].length : 'none');

// Let's see how <body> starts and finishes
const bodyStart = html.indexOf('<body');
const bodyEnd = html.indexOf('</body>');
console.log('Body starts at:', bodyStart, 'ends at:', bodyEnd);

// Let's see what is inside <body> before the first section
const firstSection = html.indexOf('id="shopify-section-');
console.log('First section starts at:', firstSection);
console.log('Preamble inside body:', html.slice(bodyStart, firstSection).replace(/\s+/g, ' '));
