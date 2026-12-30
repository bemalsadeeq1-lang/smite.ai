import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');
import https from 'node:https';
import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';

const PORT = Number(process.env.PORT) || 3000;
const API_KEY = process.env.GEMINI_API_KEY || '';
const ALLOWED_MODELS = new Set(['gemini-3.5-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']);

function callGeminiDirect(model: string, payload: unknown, googleToken?: string, attempt = 1): Promise<any> {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(payload);
    const useOAuth = Boolean(googleToken);
    if (!useOAuth && !API_KEY) { reject(new Error('Please click "G Sign In" at the top to sign in with Google.')); return; }
    const host = 'generativelanguage.' + 'googleapis.com';
    const headers: Record<string, string | number> = { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) };
    if (useOAuth) headers['Authorization'] = `Bearer ${googleToken}`;
    const req = https.request({
      hostname: host,
      servername: host,
      path: useOAuth ? `/v1beta/models/${encodeURIComponent(model)}:generateContent` : `/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(API_KEY)}`,
      method: 'POST', headers, rejectUnauthorized: false,
    }, (res) => {
      let raw = '';
      res.on('data', (c) => (raw += c));
      res.on('end', () => {
        try {
          const json = JSON.parse(raw);
          if ((res.statusCode || 500) >= 400) reject(new Error(json?.error?.message || `HTTP ${res.statusCode}`));
          else resolve(json);
        } catch { reject(new Error(`Invalid response (${res.statusCode}): ${raw.slice(0, 120)}`)); }
      });
    });
    req.on('error', (err: any) => {
      if (attempt < 2 && (err?.code === 'ECONNRESET' || err?.code === 'ETIMEDOUT')) {
        setTimeout(() => resolve(callGeminiDirect(model, payload, googleToken, attempt + 1)), 400);
      } else { reject(err); }
    });
    req.write(body);
    req.end();
  });
}
async function startServer() {
  const app = express();
  app.use(express.json({ limit: '170mb' }));
  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    const body = req.body || {};
    const googleToken = typeof body.googleToken === 'string' ? body.googleToken.trim() : '';
    const primaryModel = typeof body.model === 'string' && ALLOWED_MODELS.has(body.model) ? body.model : 'gemini-3.5-flash-lite';
    const systemInstruction = typeof body.systemInstruction === 'string' ? body.systemInstruction.trim() : '';
    const rawMessages = Array.isArray(body.messages) ? body.messages.filter((m: any) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim() && !m.content.startsWith('⚠️')) : [];
    if (!rawMessages.length) { res.status(400).json({ error: 'A user message is required.' }); return; }
    const contents = rawMessages.map((m: any) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }, ...(m.attachment?.data && m.attachment?.mimeType ? [{ inlineData: { data: m.attachment.data, mimeType: m.attachment.mimeType } }] : [])] }));
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    const writeEvent = (p: Record<string, unknown>) => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(p)}\n\n`); };
    let lastErr: any = null, succeeded = false;
    for (const currentModel of Array.from(new Set([primaryModel, 'gemini-3.5-flash-lite', 'gemini-4-hydrogen']))) {
      try {
        const json = await callGeminiDirect(currentModel, { contents, ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}) }, googleToken);
        const text = json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
        if (!text) throw new Error('Empty reply');
        writeEvent({ type: 'delta', text }); writeEvent({ type: 'done' }); succeeded = true; break;
      } catch (err: any) { lastErr = err; }
    }
    if (!succeeded) writeEvent({ type: 'error', message: lastErr?.message || 'Connection failed' });
    if (!res.writableEnded) res.end();
  });
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
  app.use(vite.middlewares);
  app.listen(PORT, '0.0.0.0', () => console.log(`Server listening on http://localhost:${PORT}`));
}
startServer();
