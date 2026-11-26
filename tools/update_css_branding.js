const fs = require('fs');

let css = fs.readFileSync('assets/css/custom-enhancements.css', 'utf8');

const brandCss = `
/* ========================================================
   OFFICIAL DOVENTRA SOLUTION BRAND IDENTITY SYSTEM
   ======================================================== */
:root {
  --color-primary-blue: #353FA3;
  --color-accent-yellow: #F5E65D;
  --color-midnight-navy: #111827;
  --color-white: #FFFFFF;
  --color-brand-light-bg: #F8FAFC;
  --doventra-blue: #353FA3;
  --doventra-blue-hover: #293282;
  --doventra-blue-light: #eff1fc;
}

/* Header Brand Logo Responsiveness */
.header-logo {
  display: flex;
  align-items: center;
}

.header-logo .logo-image {
  width: 195px;
  max-width: 100%;
  height: auto;
  aspect-ratio: 890 / 184;
  display: block;
  object-fit: contain;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.header-logo .logo-image:hover {
  opacity: 0.95;
  transform: scale(1.01);
}

@media (max-width: 1024px) {
  .header-logo .logo-image {
    width: 165px;
  }
}

@media (max-width: 768px) {
  .header-logo .logo-image {
    width: 140px;
  }
}

@media (max-width: 480px) {
  .header-logo .logo-image {
    width: 125px;
  }
}

/* Footer Brand Logo */
.footer-brand-logo {
  width: 205px;
  max-width: 100%;
  height: auto;
  aspect-ratio: 890 / 184;
  display: block;
  object-fit: contain;
  margin-bottom: 8px;
}

/* Brand Standalone Icon */
.brand-icon-sm {
  width: 24px;
  height: auto;
  display: inline-block;
  vertical-align: middle;
}

.brand-icon-md {
  width: 36px;
  height: auto;
  display: inline-block;
  vertical-align: middle;
}

.brand-icon-lg {
  width: 52px;
  height: auto;
  display: block;
}

/* Account & Client Portal Modal */
.account-modal-card {
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.18);
  max-width: 440px;
  width: 90%;
  overflow: hidden;
  position: relative;
  animation: modalScaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.account-modal-header {
  background: #353FA3;
  color: #FFFFFF;
  padding: 24px 24px 20px;
  text-align: center;
  position: relative;
}

.account-modal-header .brand-logo-img {
  max-width: 180px;
  height: auto;
  margin: 0 auto 12px;
  display: block;
  filter: brightness(0) invert(1);
}

.account-modal-header h3 {
  margin: 0;
  font-size: 19px;
  font-weight: 700;
  color: #FFFFFF;
}

.account-modal-header p {
  margin: 4px 0 0;
  font-size: 13px;
  color: #E0E7FF;
}

.account-modal-close {
  position: absolute;
  top: 14px;
  right: 16px;
  background: none;
  border: none;
  color: #FFFFFF;
  font-size: 24px;
  cursor: pointer;
  line-height: 1;
  opacity: 0.85;
}

.account-modal-close:hover {
  opacity: 1;
}

.account-modal-body {
  padding: 24px;
}

.account-form-group {
  margin-bottom: 16px;
}

.account-form-group label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  margin-bottom: 6px;
}

.account-form-group input {
  width: 100%;
  padding: 10px 14px;
  border: 1.5px solid #D1D5DB;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.account-form-group input:focus {
  border-color: #353FA3;
  box-shadow: 0 0 0 3px rgba(53, 63, 163, 0.15);
}

.account-submit-btn {
  width: 100%;
  padding: 12px;
  background: #353FA3;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.account-submit-btn:hover {
  background: #293282;
}

.account-switch-text {
  text-align: center;
  margin-top: 16px;
  font-size: 13px;
  color: #6B7280;
}

.account-switch-text a {
  color: #353FA3;
  font-weight: 600;
  text-decoration: none;
}

.account-switch-text a:hover {
  text-decoration: underline;
}
`;

if (!css.includes('OFFICIAL DOVENTRA SOLUTION BRAND IDENTITY SYSTEM')) {
  css += '\n' + brandCss;
  fs.writeFileSync('assets/css/custom-enhancements.css', css, 'utf8');
  console.log('Appended brand CSS rules to custom-enhancements.css');
} else {
  console.log('Brand CSS rules already exist in custom-enhancements.css');
}
