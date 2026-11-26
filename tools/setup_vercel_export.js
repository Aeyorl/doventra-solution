const fs = require('fs');
const path = require('path');

// 1. Update server.js to export handler
let serverCode = fs.readFileSync('server.js', 'utf8');

// Replace http.createServer(async (req, res) => { with named requestHandler
if (serverCode.includes('const server = http.createServer(async (req, res) => {')) {
  serverCode = serverCode.replace(
    'const server = http.createServer(async (req, res) => {',
    'async function requestHandler(req, res) {'
  );

  // Replace end of file
  const oldEnd = `  fs.createReadStream(indexPath).pipe(res);
});

server.listen(PORT, () => {
  console.log(\`[BACKEND ACTIVE] Doventra Solution full-stack server running at http://localhost:\${PORT}\`);
  console.log(\`[ADMIN PORTAL] Access operations & catalog management portal at http://localhost:\${PORT}/admin\`);
});`;

  const newEnd = `  fs.createReadStream(indexPath).pipe(res);
}

const server = http.createServer(requestHandler);

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(\`[BACKEND ACTIVE] Doventra Solution full-stack server running at http://localhost:\${PORT}\`);
    console.log(\`[ADMIN PORTAL] Access operations & catalog management portal at http://localhost:\${PORT}/admin\`);
  });
}

module.exports = requestHandler;`;

  serverCode = serverCode.replace(oldEnd, newEnd);
  fs.writeFileSync('server.js', serverCode, 'utf8');
  console.log('server.js exported as requestHandler for Vercel & local server.');
}

// 2. Create api/index.js
fs.mkdirSync('api', { recursive: true });
const apiHandler = `const requestHandler = require('../server.js');

module.exports = (req, res) => {
  return requestHandler(req, res);
};
`;
fs.writeFileSync('api/index.js', apiHandler, 'utf8');
console.log('Created api/index.js');

// 3. Create vercel.json
const vercelConfig = {
  version: 2,
  rewrites: [
    { source: "/branding/(.*)", destination: "/public/branding/$1" },
    { source: "/favicon.ico", destination: "/public/favicon.ico" },
    { source: "/favicon.svg", destination: "/public/favicon.svg" },
    { source: "/apple-touch-icon.png", destination: "/public/apple-touch-icon.png" },
    { source: "/site.webmanifest", destination: "/public/site.webmanifest" },
    { source: "/api/(.*)", destination: "/api/index.js" },
    { source: "/admin", destination: "/api/index.js" },
    { source: "/admin/(.*)", destination: "/api/index.js" },
    { source: "/collections/(.*)", destination: "/index.html" },
    { source: "/products/(.*)", destination: "/index.html" },
    { source: "/pages/(.*)", destination: "/index.html" },
    { source: "/cart", destination: "/index.html" },
    { source: "/account/(.*)", destination: "/index.html" }
  ]
};
fs.writeFileSync('vercel.json', JSON.stringify(vercelConfig, null, 2), 'utf8');
console.log('Created vercel.json');

// 4. Create .gitignore
const gitignore = `# Dependencies
node_modules/
.npm/

# Antigravity & System
.system_generated/
.gemini/

# Uploads & Temp files
uploads/*
!uploads/.gitkeep
*.log
.DS_Store
Thumbs.db

# Vercel
.vercel/

# Environment
.env
.env.local
`;
fs.writeFileSync('.gitignore', gitignore, 'utf8');
console.log('Created .gitignore');

// 5. Create empty uploads/.gitkeep
fs.mkdirSync('uploads', { recursive: true });
if (!fs.existsSync('uploads/.gitkeep')) {
  fs.writeFileSync('uploads/.gitkeep', '');
}
