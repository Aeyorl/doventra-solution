const nodemailer = require('nodemailer');

const SMTP_HOST = process.env.SMTP_HOST || 'mail.privateemail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT) || 465;
const SMTP_SECURE = process.env.SMTP_SECURE !== 'false'; // true for 465, false for 587
const SMTP_USER = process.env.SMTP_USER || 'info@doventrasolution.com';
const SMTP_PASS = process.env.SMTP_PASS || '';
const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'info@doventrasolution.com';

let transporter = null;

function getTransporter() {
  if (!transporter && SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_SECURE,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  }
  return transporter;
}

// Helper to send email safely without throwing
async function sendMail({ to, subject, html, text, from = `"DoventraSolution System" <${SMTP_USER}>` }) {
  if (!SMTP_PASS) {
    console.log(`[MAILER SIMULATION] Notification for "${subject}" queued. (Set SMTP_PASS environment variable to send live email)`);
    return { success: false, reason: 'SMTP_PASS not configured' };
  }

  try {
    const mailer = getTransporter();
    const info = await mailer.sendMail({
      from,
      to,
      subject,
      text,
      html
    });
    console.log(`[MAILER SUCCESS] Sent "${subject}" to ${to} (Message ID: ${info.messageId})`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[MAILER ERROR] Failed to send "${subject}" to ${to}:`, err.message);
    return { success: false, error: err.message };
  }
}

// 1. Notify admin of new RFQ Quote
async function notifyNewRfq(quote) {
  const adminSubject = `[New RFQ Quote] ${quote.id} from ${quote.company} (${quote.name})`;
  const itemsHtml = (quote.items || []).map(i => `<li><strong>${i.quantity || 1}x</strong> ${i.title || i.sku || 'Hardware Item'} - $${i.price || 0}</li>`).join('');

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #353FA3; color: #ffffff; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">DoventraSolution Operations</h2>
        <p style="margin: 6px 0 0; font-size: 14px; color: #C7D2FE;">New Enterprise Hardware RFQ Received</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #111827;">
        <div style="background: #f8fafc; border-left: 4px solid #353FA3; padding: 12px 16px; margin-bottom: 20px;">
          <strong style="font-size: 16px; color: #353FA3;">Quote ID: ${quote.id}</strong><br>
          <span style="font-size: 12px; color: #64748b;">Received: ${new Date(quote.createdAt || Date.now()).toLocaleString()}</span>
        </div>
        
        <h3 style="font-size: 15px; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">Client Details</h3>
        <table style="width: 100%; font-size: 14px; margin-bottom: 20px;">
          <tr><td style="width: 35%; color: #64748b; padding: 4px 0;">Company:</td><td><strong>${quote.company}</strong></td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Contact Name:</td><td>${quote.name}</td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Email:</td><td><a href="mailto:${quote.email}" style="color: #353FA3;">${quote.email}</a></td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Phone:</td><td>${quote.phone || 'Not provided'}</td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Urgency:</td><td><span style="background: #fef3c7; color: #92400e; padding: 2px 8px; border-radius: 4px; font-size: 12px; font-weight: bold;">${quote.urgency || 'Standard'}</span></td></tr>
        </table>

        <h3 style="font-size: 15px; margin-bottom: 8px; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px;">Hardware Requirements / Bill of Materials</h3>
        <p style="background: #f1f5f9; padding: 12px; border-radius: 6px; font-size: 13px; line-height: 1.5; white-space: pre-wrap;">${quote.details || 'Standard RFQ request'}</p>
        
        ${itemsHtml ? `<h4 style="margin: 16px 0 8px;">Selected Items:</h4><ul>${itemsHtml}</ul>` : ''}

        <div style="margin-top: 28px; text-align: center;">
          <a href="https://www.doventrasolution.com/admin" style="background: #353FA3; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">Open Admin Portal</a>
        </div>
      </div>
      <div style="background: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e5e7eb;">
        DoventraSolution Inc. &bull; Enterprise IT Sourcing &bull; <a href="https://www.doventrasolution.com" style="color: #64748b;">www.doventrasolution.com</a>
      </div>
    </div>
  `;

  // Send to company notify email
  sendMail({
    to: NOTIFY_EMAIL,
    subject: adminSubject,
    html: adminHtml,
    text: `New RFQ: ${quote.id} from ${quote.name} (${quote.company}). Email: ${quote.email}. Details: ${quote.details}`
  });

  // Also send an automated confirmation to the client
  if (quote.email && quote.email.includes('@')) {
    const clientSubject = `We have received your Quote Request [${quote.id}] - DoventraSolution`;
    const clientHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="background: #353FA3; color: #ffffff; padding: 24px; text-align: center;">
          <h2 style="margin: 0; font-size: 20px;">DOVENTRA SOLUTION</h2>
          <p style="margin: 6px 0 0; font-size: 13px; color: #C7D2FE;">Enterprise IT Hardware & Procurement</p>
        </div>
        <div style="padding: 24px; background: #ffffff; color: #111827; font-size: 14px; line-height: 1.6;">
          <p>Hello <strong>${quote.name}</strong>,</p>
          <p>Thank you for submitting your Request for Quote (RFQ <strong>${quote.id}</strong>) for <strong>${quote.company}</strong>.</p>
          <p>Our senior IT procurement specialists are reviewing your technical specifications and parts availability. A formal commercial quote with volume discounts and factory-direct dispatch estimates will be provided within <strong>4 to 8 business hours</strong>.</p>
          <div style="background: #f8fafc; border-radius: 6px; padding: 14px; margin: 20px 0; border: 1px solid #e2e8f0;">
            <strong>Reference:</strong> ${quote.id}<br>
            <strong>Hardware Focus:</strong> ${quote.details ? quote.details.slice(0, 150) + '...' : 'Enterprise Hardware Solutions'}
          </div>
          <p>If you have urgent deployment timelines or need immediate BOM cross-referencing, feel free to reply directly to this email or call our direct procurement desk at <strong>(315) 930-4535</strong>.</p>
          <p style="margin-top: 24px;">Sincerely,<br><strong>DoventraSolution Commercial Procurement Desk</strong></p>
        </div>
        <div style="background: #f8fafc; padding: 14px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e5e7eb;">
          &copy; ${new Date().getFullYear()} DoventraSolution Inc. All rights reserved.
        </div>
      </div>
    `;
    sendMail({
      to: quote.email,
      subject: clientSubject,
      html: clientHtml,
      text: `Hello ${quote.name},\n\nThank you for contacting DoventraSolution. Your RFQ (${quote.id}) has been received and routed to a dedicated IT hardware specialist. We will follow up shortly.\n\nDoventraSolution Desk`
    });
  }
}

// 2. Notify admin of new Order
async function notifyNewOrder(order) {
  const adminSubject = `[New Order Placed] ${order.id} - ${order.customer?.company || 'Commercial Account'} ($${(order.total || 0).toFixed(2)})`;
  const itemsHtml = (order.items || []).map(i => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${i.title}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${i.quantity || 1}</td>
      <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${Number(i.price).toFixed(2)}</td>
    </tr>
  `).join('');

  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 650px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #047857; color: #ffffff; padding: 24px; text-align: center;">
        <h2 style="margin: 0; font-size: 20px;">New Enterprise Order Placed</h2>
        <p style="margin: 6px 0 0; font-size: 14px; color: #A7F3D0;">Order ID: ${order.id}</p>
      </div>
      <div style="padding: 24px; background: #ffffff; color: #111827;">
        <table style="width: 100%; font-size: 14px; margin-bottom: 20px;">
          <tr><td style="color: #64748b; padding: 4px 0;">Customer:</td><td><strong>${order.customer?.name}</strong> (${order.customer?.company})</td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Email:</td><td><a href="mailto:${order.customer?.email}">${order.customer?.email}</a></td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Phone:</td><td>${order.customer?.phone || 'Not provided'}</td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Payment Terms:</td><td><strong>${order.paymentMethod || 'Net 30'}</strong> (PO: ${order.poNumber || 'N/A'})</td></tr>
          <tr><td style="color: #64748b; padding: 4px 0;">Delivery Destination:</td><td>${order.shippingAddress || 'Commercial Dock'}</td></tr>
        </table>

        <h3 style="font-size: 15px; margin-bottom: 8px;">Order Items</h3>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 16px;">
          <thead>
            <tr style="background: #f8fafc; text-align: left;">
              <th style="padding: 8px; border-bottom: 1px solid #e5e7eb;">Item</th>
              <th style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">Qty</th>
              <th style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">Price</th>
            </tr>
          </thead>
          <tbody>${itemsHtml}</tbody>
        </table>

        <div style="text-align: right; font-size: 15px; margin-bottom: 20px;">
          <div>Subtotal: <strong>$${(order.subtotal || 0).toFixed(2)}</strong></div>
          <div>Shipping: <strong>$${(order.shipping || 0).toFixed(2)}</strong></div>
          <div style="font-size: 18px; color: #047857; margin-top: 6px;">Total: <strong>$${(order.total || 0).toFixed(2)}</strong></div>
        </div>

        <div style="text-align: center; margin-top: 24px;">
          <a href="https://www.doventrasolution.com/admin" style="background: #353FA3; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block;">Manage Order in Admin Portal</a>
        </div>
      </div>
    </div>
  `;

  sendMail({
    to: NOTIFY_EMAIL,
    subject: adminSubject,
    html: adminHtml,
    text: `New order: ${order.id} for ${order.customer?.company}. Total: $${(order.total || 0).toFixed(2)}`
  });
}

// 3. Notify admin of new Contact message
async function notifyNewContact(contact) {
  const adminSubject = `[Website Contact Inquiry] from ${contact.name || 'Visitor'} (${contact.email || ''})`;
  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #353FA3; color: #ffffff; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 18px;">Customer Inquiry Received</h2>
      </div>
      <div style="padding: 24px; background: #ffffff; font-size: 14px;">
        <p><strong>From:</strong> ${contact.name || 'Anonymous'}</p>
        <p><strong>Email:</strong> <a href="mailto:${contact.email}">${contact.email}</a></p>
        <p><strong>Phone:</strong> ${contact.phone || 'N/A'}</p>
        <p><strong>Subject:</strong> ${contact.subject || 'General Inquiry'}</p>
        <div style="background: #f8fafc; padding: 14px; border-radius: 6px; border: 1px solid #e2e8f0; margin-top: 14px;">
          ${contact.message || contact.details || 'No message body'}
        </div>
      </div>
    </div>
  `;

  sendMail({
    to: NOTIFY_EMAIL,
    subject: adminSubject,
    html: adminHtml,
    text: `Contact inquiry from ${contact.name} (${contact.email}): ${contact.message || contact.details}`
  });
}

// 4. Notify admin of direct BOM Upload
async function notifyBomUpload(data) {
  const adminSubject = `[Direct BOM File Uploaded] ${data.fileName}`;
  const adminHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background: #353FA3; color: #ffffff; padding: 20px; text-align: center;">
        <h2 style="margin: 0; font-size: 18px;">Bill of Materials (BOM) Upload</h2>
      </div>
      <div style="padding: 24px; background: #ffffff; font-size: 14px;">
        <p>A client has uploaded a Bill of Materials for automated sourcing:</p>
        <p><strong>File Name:</strong> ${data.fileName}</p>
        <p>Log into the Operations Admin portal to review and assign to a procurement engineer:</p>
        <p><a href="https://www.doventrasolution.com/admin" style="color: #353FA3; font-weight: bold;">https://www.doventrasolution.com/admin</a></p>
      </div>
    </div>
  `;

  sendMail({
    to: NOTIFY_EMAIL,
    subject: adminSubject,
    html: adminHtml,
    text: `BOM file uploaded: ${data.fileName}. Check admin portal.`
  });
}

// 5. Test connection
async function verifySmtp() {
  if (!SMTP_PASS) {
    return { success: false, reason: 'SMTP_PASS is not set in environment variables' };
  }
  try {
    const mailer = getTransporter();
    await mailer.verify();
    return { success: true, host: SMTP_HOST, user: SMTP_USER, port: SMTP_PORT };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

module.exports = {
  sendMail,
  notifyNewRfq,
  notifyNewOrder,
  notifyNewContact,
  notifyBomUpload,
  verifySmtp
};

