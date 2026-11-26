const fs = require('fs');

const html = fs.readFileSync('homepage.html', 'utf8');

// List of section IDs we found earlier
const sectionIds = [
  'shopify-section-sections--34414553399549__header_announcements_hpftAd',
  'shopify-section-sections--34414553399549__header_section_rJtVMA',
  'shopify-section-template--34414558380285__new_banner_section_4qKC9H',
  'shopify-section-template--34414558380285__stats_section_HWifad',
  'shopify-section-template--34414558380285__partner_logos_section_KmVmEr',
  'shopify-section-template--34414558380285__hardware_collection_przbqK',
  'shopify-section-template--34414558380285__it_infrastructure_solutions_8qKdYN',
  'shopify-section-template--34414558380285__products_collection_section_r4RRaK',
  'shopify-section-template--34414558380285__supply_chain_section_7Dpcg8',
  'shopify-section-template--34414558380285__corporate_features_section_MVEr3T',
  'shopify-section-template--34414558380285__process_steps_section_H6UP6L',
  'shopify-section-template--34414558380285__bom_form_section_eVeFmq',
  'shopify-section-sections--34414553268477__trust_bar_4t7EcY',
  'shopify-section-sections--34414553268477__footer_m9NzUG',
  'shopify-section-sections--34414553268477__section_Wt7cey',
  'shopify-section-sections--34414553268477__footer_VkxkVe',
  'shopify-section-sections--34414553268477__footer_utilities_BYXjNG'
];

fs.mkdirSync('sections_dump', { recursive: true });

for (const sid of sectionIds) {
  const startIdx = html.indexOf(`id="${sid}"`);
  if (startIdx === -1) {
    console.log(`Section not found by id="${sid}"`);
    continue;
  }
  // Find opening <div
  const openDiv = html.lastIndexOf('<div', startIdx);
  // Find where next section starts or end
  let endIdx = html.length;
  for (const otherId of sectionIds) {
    if (otherId === sid) continue;
    const nextPos = html.indexOf(`id="${otherId}"`, startIdx + 10);
    if (nextPos !== -1 && nextPos < endIdx) {
      endIdx = html.lastIndexOf('<div', nextPos);
    }
  }
  const sectionContent = html.slice(openDiv, endIdx);
  const cleanName = sid.replace(/shopify-section-|template--\d+__|sections--\d+__/g, '');
  fs.writeFileSync(`sections_dump/${cleanName}.html`, sectionContent);
  console.log(`Saved sections_dump/${cleanName}.html (${sectionContent.length} bytes)`);
}
