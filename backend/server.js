const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const path = require('path');
const url = require('url');

const PORT = Number(process.env.PORT || 8091);
const ROOT_DIR = path.resolve(__dirname, '..');
const APP_DIR = path.join(ROOT_DIR, 'app');
const DB_PATH = path.join(__dirname, 'data', 'db.json');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

function readDb() {
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error('Request body is too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
  const filePath = path.resolve(APP_DIR, cleanPath.replace(/^\/+/, ''));

  if (!filePath.startsWith(APP_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

function cloudinarySignature() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      configured: false,
      message: 'Cloudinary environment variables are not configured yet.'
    };
  }

  const timestamp = Math.round(Date.now() / 1000);
  const folder = 'glowe/profiles';
  const signatureBase = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(signatureBase).digest('hex');

  return {
    configured: true,
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature
  };
}

async function handleApi(req, res, pathname) {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const db = readDb();

  if (pathname === '/api/health' && req.method === 'GET') {
    sendJson(res, 200, {
      ok: true,
      backend: 'GloWe local backend',
      cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)
    });
    return;
  }

  if (pathname === '/api/profile' && req.method === 'GET') {
    sendJson(res, 200, db.profile);
    return;
  }

  if (pathname === '/api/profile' && req.method === 'PUT') {
    const body = await readBody(req);
    db.profile = { ...db.profile, ...body, updatedAt: new Date().toISOString() };
    writeDb(db);
    sendJson(res, 200, db.profile);
    return;
  }

  if (pathname === '/api/projects' && req.method === 'GET') {
    sendJson(res, 200, db.projects);
    return;
  }

  if (pathname === '/api/projects' && req.method === 'POST') {
    const body = await readBody(req);
    const project = {
      id: body.id || `project-${Date.now()}`,
      title: body.title || 'Untitled project',
      status: body.status || 'Draft',
      description: body.description || '',
      createdAt: new Date().toISOString()
    };
    db.projects = [project, ...db.projects];
    writeDb(db);
    sendJson(res, 201, project);
    return;
  }

  if (pathname === '/api/opportunities' && req.method === 'GET') {
    sendJson(res, 200, db.opportunities);
    return;
  }

  if (pathname === '/api/opportunities' && req.method === 'POST') {
    const body = await readBody(req);
    const opportunity = { id: body.id || `opportunity-${Date.now()}`, ...body, createdAt: new Date().toISOString() };
    db.opportunities = [opportunity, ...db.opportunities];
    writeDb(db);
    sendJson(res, 201, opportunity);
    return;
  }

  if (pathname === '/api/posts' && req.method === 'GET') {
    sendJson(res, 200, db.posts);
    return;
  }

  if (pathname === '/api/posts' && req.method === 'POST') {
    const body = await readBody(req);
    const post = { id: body.id || `post-${Date.now()}`, ...body, createdAt: new Date().toISOString() };
    db.posts = [post, ...db.posts];
    writeDb(db);
    sendJson(res, 201, post);
    return;
  }

  if (pathname === '/api/cloudinary/signature' && req.method === 'POST') {
    sendJson(res, 200, cloudinarySignature());
    return;
  }

  sendJson(res, 404, { error: 'API route not found' });
}

const server = http.createServer(async (req, res) => {
  const { pathname } = url.parse(req.url);
  try {
    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname);
      return;
    }
    serveStatic(req, res, pathname);
  } catch (error) {
    sendJson(res, 500, { error: error.message || 'Server error' });
  }
});

server.listen(PORT, () => {
  console.log(`GloWe backend running at http://127.0.0.1:${PORT}`);
});
