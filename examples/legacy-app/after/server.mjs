/**
 * AFTER: Legacy HTTP kontratı korunarak pricing seam'i ayrıldı,
 * stack trace sızıntısı kapatıldı ve JSON parse hatası 400'e çekildi.
 */
import http from 'node:http';
import { calculateCheckout } from './pricing.mjs';

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'content-type': 'application/json' });
  res.end(JSON.stringify(payload));
}

export async function handleAfterRequest(req, res) {
  if (req.method === 'GET' && req.url === '/health') {
    return sendJson(res, 200, { status: 'ok' });
  }

  if (req.method === 'POST' && req.url === '/checkout') {
    let body;
    try {
      const chunks = [];
      for await (const c of req) chunks.push(Buffer.from(c));
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      return sendJson(res, 400, { err: 'INVALID_JSON' });
    }

    try {
      const result = calculateCheckout(body?.items, body?.coupon);
      if (!result.ok) {
        return sendJson(res, 400, { err: result.code });
      }

      // Legacy response shape korunuyor: { status: "ok", subtotal, discount, total }
      return sendJson(res, 200, {
        status: 'ok',
        subtotal: result.subtotal,
        discount: result.discount,
        total: result.total,
      });
    } catch {
      // Stack trace asla response'a sızmaz
      return sendJson(res, 500, { err: 'INTERNAL' });
    }
  }

  return sendJson(res, 404, { err: 'NOT_FOUND' });
}

export function createAfterServer() {
  return http.createServer(handleAfterRequest);
}
