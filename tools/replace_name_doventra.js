const fs = require('fs');
const path = require('path');

console.log('Replacing "Buy IT Solutions" with "Doventra Solution" across all project files...');

// 1. Copy Doventra logos to override Group_82 and Group_83
fs.copyFileSync('assets/images/doventra_logo.svg', 'assets/images/Group_82_49c28376-2d52-46df-84e1-de326e701cdf.svg');
fs.copyFileSync('assets/images/doventra_logo_white.svg', 'assets/images/Group_83.svg');
console.log('Updated logo SVGs in assets/images/');

const files = [
  'index.html',
  'server.js',
  'package.json',
  'README.md',
  'assets/js/app.js',
  'assets/css/custom-enhancements.css',
  'data/quotes.json',
  'data/orders.json',
  'data/subscribers.json',
  'data/contacts.json'
];

function replaceInText(content) {
  let res = content;

  // Specific exact replacements first
  res = res.replace(/Buy IT Solutions Inc\./g, 'Doventra Solution Inc.');
  res = res.replace(/Buy IT Solutions Inc/g, 'Doventra Solution Inc');
  res = res.replace(/Buy IT Solutions/g, 'Doventra Solution');
  res = res.replace(/Buy IT Solution Inc\./g, 'Doventra Solution Inc.');
  res = res.replace(/Buy IT Solution Inc/g, 'Doventra Solution Inc');
  res = res.replace(/Buy IT Solution/g, 'Doventra Solution');
  res = res.replace(/BUY IT SOLUTIONS/g, 'DOVENTRA SOLUTION');
  res = res.replace(/BUY IT SOLUTION/g, 'DOVENTRA SOLUTION');

  // Shopify theme name or code names
  res = res.replace(/Buyitsolution\s*\/\s*Live/g, 'Doventra Solution / Live');
  res = res.replace(/Buyitsolutions/g, 'Doventra Solution');
  res = res.replace(/Buyitsolution/g, 'Doventra Solution');
  res = res.replace(/buyitsolutions/g, 'doventrasolution');
  res = res.replace(/buyitsolution/g, 'doventrasolution');
  res = res.replace(/BuyITSolutions/g, 'DoventraSolution');

  // Domains & Emails
  res = res.replace(/sales@buyitsolutions\.com/g, 'sales@doventrasolution.com');
  res = res.replace(/https?:\/\/buyitsolutions\.com/g, 'https://doventrasolution.com');
  res = res.replace(/\/\/buyitsolutions\.com/g, '//doventrasolution.com');
  res = res.replace(/buyitsolutions\.com/g, 'doventrasolution.com');

  // Local storage and css tokens
  res = res.replace(/buyit_cart/g, 'doventra_cart');
  res = res.replace(/buyit-cart-drawer/g, 'doventra-cart-drawer');
  res = res.replace(/--buyit-/g, '--doventra-');
  res = res.replace(/var\(--buyit-/g, 'var(--doventra-');

  return res;
}

files.forEach(f => {
  if (fs.existsSync(f)) {
    const original = fs.readFileSync(f, 'utf8');
    const updated = replaceInText(original);
    if (original !== updated) {
      fs.writeFileSync(f, updated, 'utf8');
      console.log(`Updated ${f}`);
    } else {
      console.log(`No changes needed in ${f}`);
    }
  }
});

console.log('Completed all replacements!');
