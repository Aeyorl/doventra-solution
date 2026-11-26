const fs = require('fs');
const path = require('path');

const localImages = new Set(fs.readdirSync('assets/images'));
console.log('Local images count:', localImages.size);

const html = fs.readFileSync('homepage.html', 'utf8');

// Match image URLs
let count = 0;
let replaced = 0;

const newHtml = html.replace(/((?:https?:)?\/\/(?:buyitsolutions\.com|cdn\.shopify\.com)\/[^"'?#<>\s]+\/([a-zA-Z0-9_\-\.]+\.(?:png|jpg|jpeg|svg|webp)))(?:[?][^"'\s<>]*)?/gi, (match, fullUrl, fileName) => {
  count++;
  if (localImages.has(fileName)) {
    replaced++;
    return 'assets/images/' + fileName;
  }
  return match;
});

console.log(`Found ${count} image references. Replaced ${replaced} with local assets/images/`);
