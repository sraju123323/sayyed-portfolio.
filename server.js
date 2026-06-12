const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 8000;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

const server = http.createServer((req, res) => {
  const decodedUrl = decodeURIComponent(req.url);
  const parsedUrl = new URL(decodedUrl, `http://localhost:${PORT}`);
  const pathname = parsedUrl.pathname;

  // ==========================================
  // Route: GET /api/data
  // ==========================================
  if (pathname === '/api/data' && req.method === 'GET') {
    fs.readFile(path.join(PUBLIC_DIR, 'data.json'), 'utf-8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read data file' }));
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
      }
    });
    return;
  }

  // ==========================================
  // Route: POST /api/data (Save site data)
  // ==========================================
  if (pathname === '/api/data' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body);
        
        // Trim and lowercase comparison for user safety
        if (!payload.password || payload.password.trim().toLowerCase() !== 'admin') {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Unauthorized: Invalid password' }));
          return;
        }

        fs.writeFile(
          path.join(PUBLIC_DIR, 'data.json'),
          JSON.stringify(payload.data, null, 2),
          'utf-8',
          err => {
            if (err) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Failed to save data' }));
            } else {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: true }));
            }
          }
        );
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON request payload' }));
      }
    });
    return;
  }

  // ==========================================
  // Route: POST /api/contact (Receive message)
  // ==========================================
  if (pathname === '/api/contact' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const messageData = JSON.parse(body);
        if (!messageData.name || !messageData.email || !messageData.message) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Missing required message fields' }));
          return;
        }

        const messagesFilePath = path.join(PUBLIC_DIR, 'messages.json');
        
        fs.readFile(messagesFilePath, 'utf-8', (err, data) => {
          let messages = [];
          if (!err && data) {
            try {
              messages = JSON.parse(data);
            } catch (parseErr) {
              messages = [];
            }
          }

          const newMessage = {
            id: 'msg-' + Date.now(),
            name: messageData.name.trim(),
            email: messageData.email.trim(),
            message: messageData.message.trim(),
            timestamp: new Date().toISOString()
          };

          messages.push(newMessage);

          fs.writeFile(messagesFilePath, JSON.stringify(messages, null, 2), 'utf-8', writeErr => {
            if (writeErr) {
              res.writeHead(500, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ error: 'Failed to save message on server' }));
            } else {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({ success: true }));
            }
          });
        });

      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid JSON request payload' }));
      }
    });
    return;
  }

  // ==========================================
  // Route: GET /api/messages (Fetch messages list)
  // ==========================================
  if (pathname === '/api/messages' && req.method === 'GET') {
    const password = parsedUrl.searchParams.get('password') || '';
    if (password.trim().toLowerCase() !== 'admin') {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized: Invalid password' }));
      return;
    }

    fs.readFile(path.join(PUBLIC_DIR, 'messages.json'), 'utf-8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read messages file' }));
      } else {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data || '[]');
      }
    });
    return;
  }

  // ==========================================
  // Route: DELETE /api/messages (Delete message)
  // ==========================================
  if (pathname === '/api/messages' && req.method === 'DELETE') {
    const password = parsedUrl.searchParams.get('password') || '';
    const messageId = parsedUrl.searchParams.get('id') || '';

    if (password.trim().toLowerCase() !== 'admin') {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Unauthorized: Invalid password' }));
      return;
    }

    if (!messageId) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Missing message ID' }));
      return;
    }

    const messagesFilePath = path.join(PUBLIC_DIR, 'messages.json');

    fs.readFile(messagesFilePath, 'utf-8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to read messages' }));
        return;
      }

      try {
        let messages = JSON.parse(data || '[]');
        const filteredMessages = messages.filter(m => m.id !== messageId);

        fs.writeFile(messagesFilePath, JSON.stringify(filteredMessages, null, 2), 'utf-8', writeErr => {
          if (writeErr) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to update messages' }));
          } else {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: true }));
          }
        });
      } catch (parseErr) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Corrupt messages data' }));
      }
    });
    return;
  }

  // ==========================================
  // Static File Serving
  // ==========================================
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);
  
  const ext = path.extname(filePath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
      } else {
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('500 Internal Server Error: ' + err.code);
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType });
      res.end(content, 'utf-8');
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}/`);
  console.log(`Open http://localhost:${PORT}/ in your browser to view the website.`);
});
