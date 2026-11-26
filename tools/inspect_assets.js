const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

// Find all link tags
const linkTags = [...html.matchAll(/<link([^>]+)>/gi)].map(m => m[1]);
console.log('All link tags count:', linkTags.length);
linkTags.forEach(lt => {
  if (lt.includes('stylesheet') || lt.includes('preload') || lt.includes('.css')) {
    console.log('LINK:', lt);
  }
});

// Let's also check all script tags or assets
const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["'][^>]*>/gi)].map(m => m[1]);
console.log('External scripts count:', scripts.length);
scripts.slice(0, 15).forEach(s => console.log(' SCRIPT:', s));
