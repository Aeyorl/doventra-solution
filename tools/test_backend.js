const http = require('http');

function postJson(path, payload) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(payload);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 3000,
      path: path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, res => {
      let body = '';
      res.on('data', c => body += c);
      res.on('end', () => resolve(JSON.parse(body)));
    });
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

async function testBackend() {
  console.log('Testing RFQ endpoint...');
  const rfqRes = await postJson('/api/rfq', {
    name: 'Marcus Brody',
    email: 'mbrody@nexustech.com',
    company: 'Nexus Tech Systems',
    phone: '(315) 555-9012',
    urgency: 'immediate',
    details: 'Requesting volume pricing for 50x AddOn 100G transceivers and 12x Cisco 9300 switches.'
  });
  console.log('RFQ Result:', rfqRes);

  console.log('\nTesting Checkout Order endpoint...');
  const orderRes = await postJson('/api/checkout', {
    name: 'Elena Rostova',
    email: 'elena@vanguardit.com',
    company: 'Vanguard IT Infrastructure',
    phone: '(315) 555-4422',
    poNumber: 'PO-VG-2026-908',
    paymentMethod: 'Net 30 Enterprise Terms',
    shippingAddress: '450 Industrial Parkway, Syracuse, NY 13202',
    items: [
      { id: 'p11', title: 'Cisco Catalyst 9300 48-Port PoE+ Switch', sku: 'C9300-48P-E', price: 3450.00, quantity: 2 },
      { id: 'p12', title: 'APC Smart-UPS On-Line SRT 3000VA', sku: 'SRT3000RMXLA', price: 2680.00, quantity: 1 }
    ]
  });
  console.log('Order Result:', orderRes);

  console.log('\nTesting Newsletter endpoint...');
  const newsRes = await postJson('/api/newsletter', { email: 'cto@globaldatacenter.net' });
  console.log('Newsletter Result:', newsRes);
}

testBackend();
