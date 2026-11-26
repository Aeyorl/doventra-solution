const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

// Extract all style blocks
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map(m => m[1]);

console.log('Writing extracted inline styles...');
fs.writeFileSync('extracted_inline_styles.css', styles.join('\n\n'));

// Let's find colors in styles
const colorVars = styles.join('\n').match(/--[\w-]+:\s*[^;]+;/g) || [];
console.log('Total CSS variables found:', colorVars.length);
const uniqueVars = [...new Set(colorVars)];
console.log('Unique CSS vars count:', uniqueVars.length);
fs.writeFileSync('extracted_vars.txt', uniqueVars.join('\n'));

// Let's inspect sections detail
const sectionRegex = /<div\s+id=["'](shopify-section-[^"']+)["'][\s\S]*?<\/div>\s*(?=<div\s+id=["']shopify-section-|<\/main>|<footer|$)/gi;
let match;
const sectionNames = [];
while ((match = sectionRegex.exec(html)) !== null) {
  sectionNames.push({
    id: match[1],
    len: match[0].length,
    preview: match[0].slice(0, 150).replace(/\s+/g, ' ')
  });
}
console.log('Parsed sections count:', sectionNames.length);
sectionNames.forEach(s => console.log(`  ${s.id} (${s.len} bytes): ${s.preview}`));
