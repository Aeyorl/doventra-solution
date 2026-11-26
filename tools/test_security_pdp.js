const http = require('http');

async function testSecurityAndPDP() {
  const get = (url, headers = {}) => new Promise((resolve) => {
    http.get(url, { headers }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }));
    });
  });

  const post = (url, payload = {}) => new Promise((resolve) => {
    const dataStr = JSON.stringify(payload);
    const u = new URL(url);
    const req = http.request(u, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(dataStr)
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, data }));
    });
    req.write(dataStr);
    req.end();
  });

  console.log('--- 1. Testing Unauthenticated /admin ---');
  const unauthAdmin = await get('http://localhost:3000/admin');
  console.log('/admin unauthenticated status:', unauthAdmin.status);
  console.log('Displays Admin Login form:', unauthAdmin.data.includes('Master Administrative Password'));

  console.log('\n--- 2. Testing Invalid Password ---');
  const badLogin = await post('http://localhost:3000/api/admin/login', { password: 'wrongpassword' });
  console.log('Bad login status:', badLogin.status, JSON.parse(badLogin.data).message);

  console.log('\n--- 3. Testing Valid Password ---');
  const goodLogin = await post('http://localhost:3000/api/admin/login', { password: 'doventra2026' });
  console.log('Good login status:', goodLogin.status);
  const cookie = goodLogin.headers['set-cookie'] ? goodLogin.headers['set-cookie'][0] : '';
  console.log('Received session cookie:', cookie.split(';')[0]);

  console.log('\n--- 4. Testing Authenticated /admin with Session Cookie ---');
  const authAdmin = await get('http://localhost:3000/admin', { cookie });
  console.log('/admin authenticated status:', authAdmin.status);
  console.log('Displays Operations Management dashboard:', authAdmin.data.includes('Operations & Inventory Management'));
  console.log('Has Log Out button:', authAdmin.data.includes('Log Out'));

  console.log('\n--- 5. Testing PDP Technical Datasheet Endpoint ---');
  const datasheet = await get('http://localhost:3000/api/products/datasheet?sku=JL661A-AO');
  console.log('Datasheet status:', datasheet.status);
  console.log('Datasheet content contains MPN JL661A-AO:', datasheet.data.includes('JL661A-AO'));
  console.log('Datasheet has DoventraSolution branding:', datasheet.data.includes('DoventraSolution'));

  console.log('\nAll tests complete.');
}

testSecurityAndPDP();
