const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');

const regex = /<img[^>]+(?:logo|Group_82)[^>]*>/gi;
let m;
while ((m = regex.exec(html)) !== null) {
  console.log('Logo img tag:', m[0]);
}

// Check header text or svg logo
const headerIdx = html.indexOf('site-header');
if (headerIdx !== -1) {
  console.log('\nHeader snippet around logo:');
  const snippet = html.slice(headerIdx, headerIdx + 2000);
  const logoMatch = snippet.match(/<a[^>]+class="[^"]*logo[^"]*"[^>]*>[\s\S]*?<\/a>/i) ||
                    snippet.match(/<div[^>]+class="[^"]*header__heading[^"]*"[^>]*>[\s\S]*?<\/div>/i);
  if (logoMatch) console.log(logoMatch[0]);
}
