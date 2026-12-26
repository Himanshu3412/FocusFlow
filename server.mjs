import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, 'dist');
const mode = process.argv.includes('--dev') ? 'dev' : process.argv.includes('--api-only') ? 'api' : 'production';
const port = Number(process.env.PORT || 8787);
const requestLimit = 30;
const requestWindowMs = 60_000;
const requestCounts = new Map();

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

const sendJson = (res, statusCode, value) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(value));
};

const setCorsHeaders = res => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
};

const isRateLimited = ip => {
  const now = Date.now();
  const entry = requestCounts.get(ip);

  if (!entry || now - entry.start > requestWindowMs) {
    requestCounts.set(ip, { start: now, count: 1 });
    return false;
  }

  entry.count += 1;
  return entry.count > requestLimit;
};

const readJsonBody = (req, limitBytes = 1_000_000) =>
  new Promise((resolve, reject) => {
    let body = '';

    req.on('data', chunk => {
      body += chunk;
      if (Buffer.byteLength(body) > limitBytes) {
        reject(new Error('Request body is too large'));
        req.destroy();
      }
    });

    req.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch {
        reject(new Error('Invalid JSON request body'));
      }
    });

    req.on('error', reject);
  });

const fetchWithTimeout = async (url, init, timeoutMs = 20_000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
};

const callGemini = async (systemPrompt, userPrompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured on the server');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetchWithTimeout(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned an empty response');
  return text;
};

const callOpenAI = async (systemPrompt, userPrompt) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured on the server');

  const response = await fetchWithTimeout('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.4,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('OpenAI returned an empty response');
  return text;
};

const handleAIRequest = async (req, res) => {
  const ip = req.socket.remoteAddress || 'unknown';
  if (isRateLimited(ip)) {
    sendJson(res, 429, { error: 'Too many AI requests. Please try again later.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const provider = body.provider;
    const systemPrompt = body.systemPrompt;
    const userPrompt = body.userPrompt;

    if (provider !== 'gemini' && provider !== 'openai') {
      sendJson(res, 400, { error: 'Provider must be gemini or openai' });
      return;
    }

    if (typeof systemPrompt !== 'string' || typeof userPrompt !== 'string') {
      sendJson(res, 400, { error: 'systemPrompt and userPrompt must be strings' });
      return;
    }

    const text =
      provider === 'gemini'
        ? await callGemini(systemPrompt, userPrompt)
        : await callOpenAI(systemPrompt, userPrompt);

    sendJson(res, 200, { text });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI proxy request failed';
    sendJson(res, 502, { error: message });
  }
};

const serveStaticFile = (req, res) => {
  const requestUrl = new URL(req.url || '/', 'http://localhost');
  const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const filePath = path.resolve(distDir, `.${pathname}`);

  if (!filePath.startsWith(`${distDir}${path.sep}`)) {
    sendJson(res, 403, { error: 'Forbidden' });
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (error || !stats.isFile()) {
      const indexPath = path.join(distDir, 'index.html');
      fs.readFile(indexPath, (indexError, content) => {
        if (indexError) {
          sendJson(res, 404, { error: 'Application build not found' });
          return;
        }
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        });
        res.end(content);
      });
      return;
    }

    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[extension] || 'application/octet-stream',
      'Cache-Control': extension === '.html' ? 'no-cache' : 'public, max-age=3600',
    });
    fs.createReadStream(filePath).pipe(res);
  });
};

const server = http.createServer((req, res) => {
  setCorsHeaders(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/api/health') {
    sendJson(res, 200, { status: 'ok', mode });
    return;
  }

  if (req.method === 'POST' && req.url === '/api/ai') {
    handleAIRequest(req, res);
    return;
  }

  if (mode === 'production' && req.method === 'GET') {
    serveStaticFile(req, res);
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(port, () => {
  console.log(`FocusFlow server listening on http://localhost:${port} (${mode})`);
});

if (mode === 'dev') {
  const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const viteProcess = spawn(npmCommand, ['run', 'dev:vite'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true,
  });

  viteProcess.on('exit', code => {
    server.close();
    process.exitCode = code || 0;
  });
}
