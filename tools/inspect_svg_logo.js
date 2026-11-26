const fs = require('fs');

const svg = fs.readFileSync('assets/images/Group_82_49c28376-2d52-46df-84e1-de326e701cdf.svg', 'utf8');
console.log('SVG length:', svg.length);
console.log('SVG contains "Buy" or text:', /buy|solution/i.test(svg));
console.log('SVG sample:', svg.slice(0, 500));
