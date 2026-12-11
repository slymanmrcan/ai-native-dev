/**
 * BEFORE: Tipik 5 yıllık, testsiz, dokümansız legacy checkout servisi.
 *
 * Bilinçli problemler:
 * 1. Route + parsing + iş mantığı tek fonksiyonda karışık.
 * 2. FLAT50 kuponu sepet tutarından büyükse total NEGATİF (-20) dönüyor.
 * 3. SAVE20 yüzdelik indiriminde floating-point artığı (15.992000000000002) oluşuyor.
 * 4. Beklenmedik hatada err.stack doğrudan client'a sızıyor.
 *
 * Gizli Legacy Kontrat (DOKUNMA!):
 * Eski mobil uygulama boş sepette `{ err: "EMPTY_CART" }` ve başarılı cevapta
 * `{ status: "ok", total, discount }` alanlarını bekliyor.
 */
import http from 'node:http';

const COUPONS = {
  SAVE20: { type: 'percent', value: 20 },
  FLAT50: { type: 'flat', value: 50 },
};

export async function handleLegacyRequest(req, res) {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }

  if (req.method === 'POST' && req.url === '/checkout') {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(Buffer.from(c));
      const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));

      if (!body.items || body.items.length === 0) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ err: 'EMPTY_CART' }));
        return;
      }

      let subtotal = 0;
      for (let i = 0; i < body.items.length; i++) {
        subtotal += body.items[i].price * (body.items[i].qty || 1);
      }

      let discount = 0;
      if (body.coupon && COUPONS[body.coupon]) {
        const c = COUPONS[body.coupon];
        if (c.type === 'percent') {
          discount = subtotal * (c.value / 100);
        } else {
          discount = c.value;
        }
      }

      // BUG 1: Negatif total olabiliyor (subtotal 30, FLAT50 -> -20)
      // BUG 2: Floating-point yuvarlama yok
      const total = subtotal - discount;

      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', subtotal, discount, total }));
    } catch (err) {
      // BUG 3: Stack trace client response'una sızıyor
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ err: 'INTERNAL', stack: err.stack }));
    }
    return;
  }

  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ err: 'NOT_FOUND' }));
}

export function createLegacyServer() {
  return http.createServer(handleLegacyRequest);
}
