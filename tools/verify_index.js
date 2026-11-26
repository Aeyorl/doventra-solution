const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('Has base href:', html.includes('<base href="/">'));
console.log('Check css links:');
const cssLinks = [...html.matchAll(/<link[^>]+href=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]).filter(h => h.includes('assets'));
cssLinks.forEach(c => console.log('  ', c));

console.log('Check script links:');
const jsLinks = [...html.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]).filter(s => s.includes('assets'));
jsLinks.forEach(s => console.log('  ', s));
