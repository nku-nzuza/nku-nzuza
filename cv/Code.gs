// Paste into script.google.com. Do NOT upload this file to GitHub once it holds your secret key.
const TO = 'innonzuza@gmail.com';
const SECRET_KEY = ''; // optional: reCAPTCHA v3 SECRET key

function doPost(e) {
  const p = (e && e.parameter) || {};
  // Spam checks: hidden field filled, or form sent impossibly fast
  if (p.website || Number(p.elapsed) < 3000) return reply(false);
  if (!p.name || !p.consent || !/^\S+@\S+\.\S+$/.test(p.email || '')) return reply(false);

  if (SECRET_KEY) {
    const r = JSON.parse(UrlFetchApp.fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'post',
      payload: { secret: SECRET_KEY, response: p.token || '' }
    }).getContentText());
    if (!r.success || r.score < 0.5 || r.action !== 'contact') return reply(false);
  }

  const fields = ['name', 'lastName', 'email', 'whatsapp', 'address', 'type', 'notes'];
  MailApp.sendEmail({
    to: TO,
    replyTo: p.email,
    subject: 'CV enquiry from ' + p.name.slice(0, 80),
    body: fields.map(f => f + ': ' + String(p[f] || '').slice(0, 2000)).join('\n')
  });
  return reply(true);
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok }))
    .setMimeType(ContentService.MimeType.JSON);
}
