const fs = require('fs');

const secFiles = [
  'bom_form_section_eVeFmq.html',
  'process_steps_section_H6UP6L.html',
  'products_collection_section_r4RRaK.html',
  'supply_chain_section_7Dpcg8.html'
];

for (const sf of secFiles) {
  const content = fs.readFileSync('sections_dump/' + sf, 'utf8');
  const scripts = [...content.matchAll(/<script[\s\S]*?>([\s\S]*?)<\/script>/gi)].map(m => m[1].trim()).filter(s => s.length > 0);
  console.log(`\n=== Section: ${sf} (found ${scripts.length} non-empty scripts) ===`);
  scripts.forEach((s, idx) => {
    console.log(`--- Script ${idx + 1} (${s.length} chars) ---`);
    console.log(s.slice(0, 300));
  });
}
