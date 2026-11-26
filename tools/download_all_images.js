const fs = require('fs');
const https = require('https');
const http = require('http');
const path = require('path');

const html = fs.readFileSync('homepage.html', 'utf8');

// Find all image URLs from buyitsolutions.com or shopify CDN
const regex = /(?:src|href)=["']((?:https?:)?\/\/(?:buyitsolutions\.com|cdn\.shopify\.com)\/[^"']+\.(?:png|jpg|jpeg|svg|webp)[^"']*)["']/gi;
const urls = new Set();
let match;
while ((match = regex.exec(html)) !== null) {
  let url = match[1];
  if (url.startsWith('//')) {
    url = 'https:' + url;
  }
  urls.add(url);
}

// Also check sections_dump
const secFiles = fs.readdirSync('sections_dump');
for (const sf of secFiles) {
  const content = fs.readFileSync('sections_dump/' + sf, 'utf8');
  let m;
  const r = /(?:src|href)=["']((?:https?:)?\/\/(?:buyitsolutions\.com|cdn\.shopify\.com)\/[^"']+\.(?:png|jpg|jpeg|svg|webp)[^"']*)["']/gi;
  while ((m = r.exec(content)) !== null) {
    let url = m[1];
    if (url.startsWith('//')) {
      url = 'https:' + url;
    }
    urls.add(url);
  }
}

console.log('Total unique image URLs to download:', urls.size);

fs.mkdirSync('assets/images', { recursive: true });

const urlList = Array.from(urls);

function downloadFile(url, dest) {
  return new Promise((resolve) => {
    try {
      const client = url.startsWith('https') ? https : http;
      const file = fs.createWriteStream(dest);
      client.get(url, (res) => {
        if (res.statusCode === 200) {
          res.pipe(file);
          file.on('finish', () => {
            file.close(() => resolve(true));
          });
        } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          file.close();
          downloadFile(res.headers.location, dest).then(resolve);
        } else {
          file.close();
          resolve(false);
        }
      }).on('error', () => {
        resolve(false);
      });
    } catch {
      resolve(false);
    }
  });
}

async function run() {
  let count = 0;
  for (let i = 0; i < urlList.length; i++) {
    const rawUrl = urlList[i];
    const cleanName = path.basename(rawUrl.split('?')[0]);
    const dest = path.join('assets/images', cleanName);
    if (!fs.existsSync(dest)) {
      const ok = await downloadFile(rawUrl, dest);
      if (ok) count++;
    } else {
      count++;
    }
  }
  console.log(`Successfully acquired ${count} images in assets/images/`);
}

run();
