const fs = require('fs');

let js = fs.readFileSync('assets/js/app.js', 'utf8');

// 1. Update Cart Empty State
const oldEmptyCart = `<div class="cart-empty-state">
            <div class="cart-empty-icon">&#128722;</div>
            <div class="cart-empty-title">Your Procurement Cart is Empty</div>`;

const newEmptyCart = `<div class="cart-empty-state">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:46px; height:auto; margin:0 auto 14px; display:block; opacity:0.9;" />
            <div class="cart-empty-title">Your Procurement Cart is Empty</div>`;

if (js.includes(oldEmptyCart)) {
  js = js.replace(oldEmptyCart, newEmptyCart);
}

// 2. Update Checkout Modal Header
const oldCheckoutHeader = `<div class="quote-modal-header" style="background:#0D35A5;">
            <div>
              <h3>Enterprise B2B Checkout</h3>
              <p>Direct factory dispatch order placement with Net 30 or payment terms.</p>
            </div>
            <button class="quote-modal-close" onclick="closeCheckoutModal()">&times;</button>
          </div>`;

const newCheckoutHeader = `<div class="quote-modal-header" style="background:#353FA3; display:flex; align-items:center; gap:14px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:36px; height:auto; filter:brightness(0) invert(1);" />
            <div style="flex:1;">
              <h3 style="margin:0; font-size:18px; color:#FFFFFF;">DoventraSolution &bull; Enterprise B2B Checkout</h3>
              <p style="margin:2px 0 0; font-size:12px; color:rgba(255,255,255,0.85);">Direct factory dispatch order placement with Net 30 or payment terms.</p>
            </div>
            <button class="quote-modal-close" onclick="closeCheckoutModal()">&times;</button>
          </div>`;

if (js.includes(oldCheckoutHeader)) {
  js = js.replace(oldCheckoutHeader, newCheckoutHeader);
}

// 3. Update RFQ Quote Modal Header
const oldQuoteHeader = `<div class="quote-modal-header">
            <div>
              <h3>Request Enterprise Hardware Quote</h3>
              <p>Guaranteed response in 4-8 business hours with volume discounting & lead times.</p>
            </div>
            <button class="quote-modal-close" onclick="closeQuoteModal()">&times;</button>
          </div>`;

const newQuoteHeader = `<div class="quote-modal-header" style="background:#353FA3; display:flex; align-items:center; gap:14px;">
            <img src="/branding/brand-icon.svg" alt="DoventraSolution" style="width:36px; height:auto; filter:brightness(0) invert(1);" />
            <div style="flex:1;">
              <h3 style="margin:0; font-size:18px; color:#FFFFFF;">DoventraSolution &bull; Request Enterprise Hardware Quote</h3>
              <p style="margin:2px 0 0; font-size:12px; color:rgba(255,255,255,0.85);">Guaranteed response in 4-8 business hours with volume discounting &amp; lead times.</p>
            </div>
            <button class="quote-modal-close" onclick="closeQuoteModal()">&times;</button>
          </div>`;

if (js.includes(oldQuoteHeader)) {
  js = js.replace(oldQuoteHeader, newQuoteHeader);
}

// 4. Add Account Modal & Event Handlers
const accountModalCode = `
  // ==========================================
  // DoventraSolution - Account & Client Portal Modal
  // ==========================================
  window.openAccountModal = function(mode = 'login') {
    let backdrop = document.getElementById('account-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'account-modal-backdrop';
      backdrop.className = 'quote-modal-backdrop';
      document.body.appendChild(backdrop);
    }

    backdrop.innerHTML = \`
      <div class="account-modal-card">
        <div class="account-modal-header">
          <button class="account-modal-close" onclick="closeAccountModal()">&times;</button>
          <img src="/branding/logo-dark.svg" alt="DoventraSolution" class="brand-logo-img" />
          <h3>\${mode === 'login' ? 'Corporate Account Sign In' : 'Create Enterprise Account'}</h3>
          <p>\${mode === 'login' ? 'Access volume pricing, Net 30 invoices, and dedicated rep quotes.' : 'Register your organization for contract pricing and procurement terms.'}</p>
        </div>
        <div class="account-modal-body">
          <form onsubmit="handleAccountSubmit(event, '\${mode}')">
            \${mode === 'register' ? \`
              <div class="account-form-group">
                <label>Company / Organization Name *</label>
                <input type="text" name="company" required placeholder="e.g. Apex Global Solutions Inc." />
              </div>
              <div class="account-form-group">
                <label>Full Name *</label>
                <input type="text" name="name" required placeholder="e.g. Michael Vance" />
              </div>
            \` : ''}
            <div class="account-form-group">
              <label>Corporate Email *</label>
              <input type="email" name="email" required placeholder="e.g. procurement@company.com" />
            </div>
            <div class="account-form-group">
              <label>Password *</label>
              <input type="password" name="password" required placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" />
            </div>
            <button type="submit" class="account-submit-btn">
              \${mode === 'login' ? 'Sign In to Client Portal' : 'Register Corporate Account'}
            </button>
          </form>
          <div class="account-switch-text">
            \${mode === 'login' 
              ? \`Need a corporate account? <a href="javascript:void(0)" onclick="openAccountModal('register')">Register here</a>\`
              : \`Already registered? <a href="javascript:void(0)" onclick="openAccountModal('login')">Sign in</a>\`
            }
          </div>
        </div>
      </div>
    \`;

    backdrop.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };

  window.closeAccountModal = function() {
    const backdrop = document.getElementById('account-modal-backdrop');
    if (backdrop) {
      backdrop.style.display = 'none';
      document.body.style.overflow = '';
    }
  };

  window.handleAccountSubmit = function(e, mode) {
    e.preventDefault();
    const email = e.target.email ? e.target.email.value : 'Authorized Representative';
    closeAccountModal();
    showToast(\`\${mode === 'login' ? 'Welcome back' : 'Account registered for'} \${email}! Enterprise contract rates active.\`);
  };

  // Wire up account links
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href*="/account/login"], a[href*="/account"], .mobile-bottom-link[href*="/account"]');
    if (link) {
      e.preventDefault();
      openAccountModal('login');
    }
  });
`;

if (!js.includes('Corporate Account Sign In')) {
  js += '\n' + accountModalCode;
}

fs.writeFileSync('assets/js/app.js', js, 'utf8');
console.log('Successfully updated assets/js/app.js with DoventraSolution branding!');
