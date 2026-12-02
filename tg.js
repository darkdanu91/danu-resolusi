/**
 * NetDesigner — Vercel Serverless Function: /api/tg
 * Webhook bot Telegram (Net Radar). Telegram mengirim pesan / tombol ke sini,
 * lalu diteruskan ke Apps Script (fungsi tgHook) yang memeriksa kunci rahasianya.
 *
 * Memakai Environment Variable yang sama dengan /api/gas: GAS_URL.
 * Diaktifkan dari aplikasi: File → 📨 Notifikasi Telegram → 🤖 Menu bot → Aktifkan.
 */
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 200; res.end('Net Radar webhook aktif'); return; }
  const url = String(process.env.GAS_URL || '').trim();
  const sec = String(req.headers['x-telegram-bot-api-secret-token'] || '');
  let body = req.body;
  try {
    if (body == null || typeof body === 'string' || Buffer.isBuffer(body)) {
      let raw = body == null ? '' : String(body);
      if (!raw) raw = await new Promise(ok => { let s = ''; req.on('data', c => s += c); req.on('end', () => ok(s)); req.on('error', () => ok('')); });
      body = JSON.parse(raw || '{}');
    }
  } catch (e) { body = {}; }
  if (sec && /^https:\/\/script\.google\.com\/.+\/exec$/.test(url) && body && body.update_id) {
    try {
      await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: 'tgHook', args: [sec, body] }), redirect: 'follow' });
    } catch (e) { /* tetap balas 200 agar Telegram tidak mengirim ulang terus-menerus */ }
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end('{"ok":true}');
};
