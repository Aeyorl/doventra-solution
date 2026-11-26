const fs = require('fs');
const files = fs.readdirSync('sections_dump');

for (const f of files) {
  const content = fs.readFileSync('sections_dump/' + f, 'utf8');
  // Strip tags and get text sample
  const text = content.replace(/<script[\s\S]*?<\/script>/gi, '')
                      .replace(/<style[\s\S]*?<\/style>/gi, '')
                      .replace(/<[^>]+>/g, ' ')
                      .replace(/\s+/g, ' ')
                      .trim();
  
  // Extract images
  const imgs = [...content.matchAll(/src=["']([^"']+)["']/gi)].map(m => m[1]);
  // Extract styles
  const hasStyle = content.includes('<style');
  const hasScript = content.includes('<script');

  console.log(`\n=== FILE: ${f} (${content.length} bytes, ${imgs.length} images, style:${hasStyle}, script:${hasScript}) ===`);
  console.log('Text preview:', text.slice(0, 200));
  if (imgs.length > 0) {
    console.log('Sample images:', imgs.slice(0, 3));
  }
}
