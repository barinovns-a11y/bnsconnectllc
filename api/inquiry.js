// Receives both forms and emails them through Resend (https://resend.com).
// Vercel environment variables:
//   RESEND_API_KEY       added by the Resend integration
//   RESEND_EMAIL_DOMAIN  added by the Resend integration; mail is sent from website@<domain>
//   INQUIRY_FROM         optional, replaces that sender, e.g. "BNS Connect <website@bnsconnectllc.com>"
//   INQUIRY_TO           optional, defaults to info@bnsconnectllc.com
const KINDS = {
  quote: { required: ['name', 'email', 'location', 'service', 'message'], fields: ['name', 'email', 'phone', 'company', 'location', 'service', 'message'], file: 'photos', ext: /\.(jpe?g|png|webp|heic)$/i, max: 5, back: '/request-a-quote/' },
  bid: { required: ['company', 'name', 'email', 'location', 'message'], fields: ['company', 'name', 'email', 'phone', 'location', 'due', 'pricing', 'planlink', 'message'], file: 'plans', ext: /\.(pdf|png|jpe?g|zip)$/i, max: 10, back: '/send-plans/' }
};
const LABEL = { name: 'Name', email: 'Email', phone: 'Phone', company: 'Company', location: 'Location', service: 'Service', message: 'Details', due: 'Bid due date', pricing: 'Pricing', planlink: 'Plan link' };
const MAX_BYTES = 4 * 1024 * 1024;
const line = (s) => s.replace(/[\r\n\t]+/g, ' ').trim();

export async function POST(request) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  const origin = request.headers.get('origin');
  const reply = (status, body) => wantsJson
    ? Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
    : body.ref
      ? new Response(null, { status: 303, headers: { Location: `${body.back}sent/?ref=${body.ref}` } })
      : new Response('Your request was not sent. Go back, check the form and try again, or email info@bnsconnectllc.com.', { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

  if (origin && origin !== new URL(request.url).origin && new URL(origin).host !== request.headers.get('host')) return reply(403, { error: 'origin' });

  let form;
  try { form = await request.formData(); } catch { return reply(400, { error: 'format' }); }
  const kind = String(form.get('kind') || ''), k = Object.hasOwn(KINDS, kind) ? KINDS[kind] : null;
  if (!k) return reply(400, { error: 'kind' });
  if (form.get('website')) return reply(400, { error: 'rejected' }); // honeypot

  const v = {};
  for (const f of k.fields) v[f] = String(form.get(f) || '').trim().slice(0, f === 'message' ? 5000 : 300);
  const fields = {};
  for (const f of k.required) if (!v[f]) fields[f] = 'This field is required.';
  if (v.email && !/^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(v.email)) fields.email = 'Enter an email address like name@example.com.';
  if (v.planlink && !/^https?:\/\/\S+$/i.test(v.planlink)) fields.planlink = 'Enter the full link, starting with https://';

  const files = form.getAll(k.file).filter((f) => typeof f === 'object' && f.size > 0);
  if (files.length > k.max) fields[k.file] = `Attach up to ${k.max} files.`;
  else if (files.some((f) => !k.ext.test(f.name))) fields[k.file] = 'One of these file types is not accepted.';
  else if (files.reduce((n, f) => n + f.size, 0) > MAX_BYTES) fields[k.file] = 'These files are over 4 MB in total.';
  if (Object.keys(fields).length) return reply(422, { error: 'fields', fields });

  const { RESEND_API_KEY, RESEND_EMAIL_DOMAIN, INQUIRY_TO = 'info@bnsconnectllc.com' } = process.env;
  const INQUIRY_FROM = process.env.INQUIRY_FROM || (RESEND_EMAIL_DOMAIN && `BNS Connect website <website@${RESEND_EMAIL_DOMAIN}>`);
  if (!RESEND_API_KEY || !INQUIRY_FROM) { console.error('inquiry: email is not configured'); return reply(503, { error: 'config' }); }

  const ref = 'BNS-' + crypto.randomUUID().replace(/-/g, '').slice(0, 8).toUpperCase();
  const subject = kind === 'bid' ? `[Bid request] ${line(v.company)}, ${line(v.location)}` : `[Quote request] ${line(v.service).replace(/-/g, ' ')}, ${line(v.location)}`;
  const attachments = [];
  for (const f of files) attachments.push({ filename: line(f.name).slice(-120), content: Buffer.from(await f.arrayBuffer()).toString('base64') });

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: INQUIRY_FROM, to: [INQUIRY_TO], reply_to: v.email, subject: `${subject} (${ref})`, text: k.fields.map((f) => `${LABEL[f]}: ${v[f] || '-'}`).join('\n') + `\n\nReference: ${ref}`, attachments })
    });
    if (!r.ok) { console.error('inquiry: email service returned', r.status); return reply(502, { error: 'delivery' }); }
  } catch { console.error('inquiry: email service unreachable'); return reply(502, { error: 'delivery' }); }
  console.log(JSON.stringify({ event: kind === 'bid' ? 'bid_submission' : 'quote_request', ref }));
  return reply(200, { ref, back: k.back });
}
