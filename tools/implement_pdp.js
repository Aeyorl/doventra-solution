const fs = require('fs');

// 1. Update app.js
let js = fs.readFileSync('assets/js/app.js', 'utf8');

const pdpCode = `
  // ==========================================
  // DoventraSolution - Product Detail Page (PDP) & Technical Datasheet
  // ==========================================
  window.openProductDetailModal = function(sku) {
    if (!sku) return;
    const p = (window.productsCatalog || []).find(item => item.sku.toLowerCase() === sku.toLowerCase()) || {
      id: 'dov-' + sku,
      title: 'Enterprise Server Component - ' + sku,
      sku: sku,
      category: 'Data Center Hardware',
      brand: 'Doventra Certified',
      price: 1299,
      stock: 'IN STOCK',
      specs: 'Enterprise architecture, high-efficiency power, certified 24/7 reliability.',
      image: '/assets/images/image_48.png'
    };

    let backdrop = document.getElementById('pdp-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'pdp-modal-backdrop';
      backdrop.className = 'quote-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    const price = (p.price || 0);
    const tier1 = price;
    const tier2 = Math.round(price * 0.94); // 6% discount for 5+
    const tier3 = Math.round(price * 0.88); // 12% discount for 20+

    backdrop.innerHTML = \`
      <div class="quote-modal" style="max-width:880px; width:95%; max-height:90vh; overflow-y:auto; border-radius:12px; padding:0;">
        <div style="background:#353FA3; color:#fff; padding:18px 24px; display:flex; align-items:center; justify-content:space-between; border-radius:12px 12px 0 0;">
          <div style="display:flex; align-items:center; gap:12px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:32px; height:auto; filter:brightness(0) invert(1);" />
            <div>
              <h3 style="margin:0; font-size:17px; font-weight:700; color:#fff;">DoventraSolution &bull; Enterprise Hardware Specification</h3>
              <p style="margin:2px 0 0; font-size:12px; color:#C7D2FE;">Factory-certified hardware &bull; ISO-compliant distribution</p>
            </div>
          </div>
          <button class="quote-modal-close" onclick="closeProductDetailModal()">&times;</button>
        </div>

        <div style="padding:24px 28px;">
          <div class="pdp-layout-grid" style="display:grid; grid-template-columns: 1fr 1.3fr; gap:32px; margin-bottom:28px;">
            <!-- Left: Gallery & Datasheet Action -->
            <div style="text-align:center;">
              <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; padding:24px; display:flex; align-items:center; justify-content:center; height:280px; margin-bottom:16px;">
                <img src="\${p.image}" alt="\${p.title}" style="max-height:240px; max-width:100%; object-fit:contain;" onerror="this.src='/assets/images/image_48.png'" />
              </div>
              
              <div style="display:flex; flex-direction:column; gap:10px;">
                <a href="/api/products/datasheet?sku=\${encodeURIComponent(p.sku)}" target="_blank" class="datasheet-btn" style="display:inline-flex; align-items:center; justify-content:center; gap:8px; background:#F1F5F9; color:#1E293B; border:1.5px solid #CBD5E1; padding:12px 16px; border-radius:6px; font-weight:700; font-size:13px; text-decoration:none; transition:all 0.2s;">
                  <span>&#128196; Download Technical Datasheet (PDF)</span>
                </a>
                <span style="font-size:11px; color:#64748B;">Includes pinouts, environmental ratings, and compliance tables</span>
              </div>
            </div>

            <!-- Right: Details, Pricing, Procurement -->
            <div>
              <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
                <span style="background:#EFF1FC; color:#353FA3; font-size:11px; font-weight:800; text-transform:uppercase; padding:3px 8px; border-radius:4px;">\${p.brand || 'Enterprise'}</span>
                <span style="background:\${p.stock === 'IN STOCK' ? '#ECFDF5' : '#EFF6FF'}; color:\${p.stock === 'IN STOCK' ? '#047857' : '#1D4ED8'}; font-size:11px; font-weight:700; padding:3px 8px; border-radius:4px;">
                  \${p.stock === 'IN STOCK' ? '&#10004; ' + p.stock + ' (Ready to Dispatch)' : p.stock}
                </span>
                <span style="font-size:11px; color:#64748B; margin-left:auto;">MPN: <strong>\${p.sku}</strong></span>
              </div>

              <h2 style="font-size:20px; font-weight:800; color:#111827; margin:0 0 12px; line-height:1.35;">\${p.title}</h2>
              <p style="font-size:13px; color:#4B5563; line-height:1.5; margin-bottom:16px;">\${p.specs}</p>

              <!-- Pricing & Volume Tiers -->
              <div style="background:#F8FAFC; border:1px solid #E2E8F0; border-radius:8px; padding:14px; margin-bottom:20px;">
                <div style="display:flex; align-items:baseline; gap:10px; margin-bottom:8px;">
                  <span style="font-size:26px; font-weight:800; color:#353FA3;">$\${price.toLocaleString()}</span>
                  <span style="font-size:13px; color:#64748B;">USD / Unit</span>
                </div>
                <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; text-align:center; font-size:11px;">
                  <div style="background:#fff; border:1px solid #E2E8F0; padding:6px; border-radius:4px;">
                    <div style="color:#64748B;">Qty 1 - 4</div>
                    <div style="font-weight:700; color:#111827;">$\${tier1.toLocaleString()}</div>
                  </div>
                  <div style="background:#fff; border:1px solid #CBD5E1; padding:6px; border-radius:4px;">
                    <div style="color:#64748B;">Qty 5 - 19</div>
                    <div style="font-weight:700; color:#353FA3;">$\${tier2.toLocaleString()} (-6%)</div>
                  </div>
                  <div style="background:#fff; border:1.5px solid #353FA3; padding:6px; border-radius:4px;">
                    <div style="color:#353FA3; font-weight:600;">Qty 20+</div>
                    <div style="font-weight:800; color:#353FA3;">$\${tier3.toLocaleString()} (-12%)</div>
                  </div>
                </div>
              </div>

              <!-- Cart & RFQ Actions -->
              <div style="display:flex; gap:10px; margin-bottom:12px;">
                <div style="display:flex; align-items:center; border:1.5px solid #CBD5E1; border-radius:6px; overflow:hidden;">
                  <button type="button" onclick="adjustPdpQty(-1)" style="padding:10px 14px; background:#F8FAFC; border:none; cursor:pointer; font-weight:700; font-size:14px;">-</button>
                  <input type="number" id="pdp-qty-input" value="1" min="1" max="999" style="width:48px; border:none; text-align:center; font-weight:700; font-size:14px; outline:none;" />
                  <button type="button" onclick="adjustPdpQty(1)" style="padding:10px 14px; background:#F8FAFC; border:none; cursor:pointer; font-weight:700; font-size:14px;">+</button>
                </div>
                <button type="button" class="btn-add-cart" style="flex:1; padding:12px 18px; font-size:14px;" onclick="addPdpToCart('\${p.sku}')">
                  Add to Procurement Cart
                </button>
              </div>

              <button type="button" class="btn-quick-quote" style="width:100%; padding:12px; font-size:14px;" onclick="openQuoteModalForSku('\${p.sku}', '\${escapeStr(p.title)}')">
                Request Contract Pricing Quote (RFQ) &rarr;
              </button>
            </div>
          </div>

          <!-- Technical Specs Table -->
          <div style="border-top:1px solid #E2E8F0; padding-top:20px;">
            <h4 style="font-size:15px; font-weight:700; color:#111827; margin:0 0 14px;">Technical Specifications &amp; Compatibility</h4>
            <div style="display:grid; grid-template-columns: repeat(2, 1fr); gap:12px; font-size:13px;">
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Hardware Category:</span> <strong style="color:#111827; float:right;">\${p.category || 'Data Center Infrastructure'}</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Manufacturer SKU:</span> <strong style="color:#111827; float:right;">\${p.sku}</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Condition &amp; Tier:</span> <strong style="color:#111827; float:right;">Brand New Factory Sealed</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Warranty Coverage:</span> <strong style="color:#111827; float:right;">3-Year Advance Hardware Replacement</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Dispatch Lead Time:</span> <strong style="color:#047857; float:right;">Same Day Dispatch (before 4PM EST)</strong></div>
              <div style="background:#F8FAFC; padding:10px 14px; border-radius:6px;"><span style="color:#64748B; font-weight:500;">Certification:</span> <strong style="color:#111827; float:right;">CE, FCC, RoHS, ISO 9001</strong></div>
            </div>
          </div>
        </div>
      </div>
    \`;

    backdrop.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };

  window.closeProductDetailModal = function() {
    const backdrop = document.getElementById('pdp-modal-backdrop');
    if (backdrop) {
      backdrop.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.adjustPdpQty = function(delta) {
    const input = document.getElementById('pdp-qty-input');
    if (input) {
      let val = parseInt(input.value, 10) || 1;
      val = Math.max(1, val + delta);
      input.value = val;
    }
  };

  window.addPdpToCart = function(sku) {
    const p = (window.productsCatalog || []).find(item => item.sku.toLowerCase() === sku.toLowerCase());
    if (!p) return;
    const qtyInput = document.getElementById('pdp-qty-input');
    const qty = qtyInput ? (parseInt(qtyInput.value, 10) || 1) : 1;

    for (let i = 0; i < qty; i++) {
      window.addToCart({
        id: p.id,
        title: p.title,
        sku: p.sku,
        price: p.price,
        image: p.image
      });
    }
    closeProductDetailModal();
    showToast(\`Added \${qty}x \${p.title} to your procurement cart.\`);
  };

  window.openQuoteModalForSku = function(sku, title) {
    closeProductDetailModal();
    window.openQuoteModal(\`Request Volume Project Quote for MPN: \${sku} (\${title})\`);
  };

  // Listen for direct URL route like /products/:sku or ?sku=:sku
  function checkUrlForPdp() {
    const path = window.location.pathname;
    if (path.includes('/products/')) {
      const parts = path.split('/products/');
      const sku = parts[1]?.split('?')[0]?.replace('/', '');
      if (sku) {
        setTimeout(() => window.openProductDetailModal(sku), 300);
      }
    } else {
      const urlParams = new URLSearchParams(window.location.search);
      const sku = urlParams.get('sku') || urlParams.get('product');
      if (sku) {
        setTimeout(() => window.openProductDetailModal(sku), 300);
      }
    }
  }
  window.addEventListener('DOMContentLoaded', checkUrlForPdp);
`;

// Insert pdpCode before end of app.js
if (!js.includes('DoventraSolution - Product Detail Page')) {
  js += '\n' + pdpCode;
}

// Update product cards in collection page to allow clicking title or image to open PDP
const oldCardClick = `<h4 style="font-size:14px;font-weight:600;color:#111827;line-height:1.4;margin:0 0 8px 0;height:40px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">
            \${p.title}
          </h4>`;

const newCardClick = `<h4 onclick="openProductDetailModal('\${p.sku}')" style="font-size:14px;font-weight:600;color:#111827;line-height:1.4;margin:0 0 8px 0;height:40px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;cursor:pointer;" title="Click to view full specifications & datasheet">
            \${p.title}
          </h4>`;

js = js.replace(oldCardClick, newCardClick);

// Also add click handler to image
const oldImg = `<img src="\${p.image}" alt="\${p.title}" style="max-height:160px;max-width:100%;object-fit:contain;" onerror="this.src='/assets/images/image_48.png'">`;
const newImg = `<img src="\${p.image}" alt="\${p.title}" onclick="openProductDetailModal('\${p.sku}')" style="max-height:160px;max-width:100%;object-fit:contain;cursor:pointer;" title="Click to view full specifications & datasheet" onerror="this.src='/assets/images/image_48.png'">`;

js = js.replace(oldImg, newImg);

fs.writeFileSync('assets/js/app.js', js, 'utf8');
console.log('Successfully added Product Detail Page (PDP) & datasheet viewer to app.js');
