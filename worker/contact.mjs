const BLOCKED = ['casino', 'viagra', 'cialis', 'porn', 'escort', 'payday loan', 'loan offer', 'guest post', 'link building', 'backlinks', 'dear sir/madam', 'investment opportunity', 'cheap seo', 'buy followers', 'mail order bride'];
const blocked = new RegExp(`\\b(${BLOCKED.join('|')})\\b`, 'i');
const LIMITS = { name: 100, email: 254, service: 60, message: 5000 };
const SERVICES = ['Website', 'Landing page', 'Clipping / clip pack', 'Custom multimedia', 'Monthly plan', 'Free sample clip', 'Free website review', 'Something else'];
const SIGNATURES = /fekal0911/i;
const SOLICITATION = [
  /^\s*(hi|hello|dear)\s+(https?:\/\/)?(www\.)?redbarkstudios\.com\b/i,
  /\b(seo|aeo|smm)\b[\s\S]{0,60}\b(improvements?|gaps?|issues|errors)\b/i,
  /limiting (your )?(organic traffic|search rankings)/i,
  /improve your (online visibility|search rankings)/i,
  /may i (send|share)\b[\s\S]{0,30}\b(quote|proposal|package|price)/i,
  /we (identified|noticed|found)\b[\s\S]{0,80}\bon your (web)?site\b/i,
];
const NAME_URL = /https?:|:\/\/|\bwww\.|\b[a-z0-9-]+\.(com|net|org|info|biz|ru|xyz|top|online|site)\b/i;
const EMAIL = /^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/i;
const CONTROL = /[\u0000-\u001f\u007f]/;
const MIN_FILL_MS = 3000;
const MAX_LINKS = 10;

async function duplicateKey(origin, fields) {
  const bytes = new TextEncoder().encode(`${fields.email.toLowerCase()}\n${fields.message.replace(/\s+/g, ' ')}`);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return `${origin}/__contact-seen/${[...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('')}`;
}

async function humanVerified(secret, token, ip) {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  const result = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  if (!result.ok) throw new Error('siteverify');
  return (await result.json()).success === true;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const wantsJson = (request.headers.get('Accept') || '').includes('application/json');
    const fail = (status, message, headers = {}) => wantsJson
      ? Response.json({ success: false, message }, { status, headers })
      : new Response(`${message} You can also email hello@redbarkstudios.com directly.`, { status, headers });
    const done = () => wantsJson
      ? Response.json({ success: true })
      : Response.redirect(`${url.origin}/thanks.html`, 303);

    if (request.method !== 'POST') return fail(405, 'This address only accepts the contact form.', { Allow: 'POST' });
    const reject = (reason, status, message) => {
      console.log(`contact rejected: ${reason}`);
      return fail(status, message);
    };
    if (request.headers.get('Origin') !== url.origin) return reject('origin', 403, 'Please use the form on redbarkstudios.com.');
    if (Number(request.headers.get('Content-Length')) > 50000) return fail(413, 'That message is too long.');

    const ip = request.headers.get('CF-Connecting-IP');
    const { success } = await env.LIMIT.limit({ key: ip || 'unknown' });
    if (!success) return reject('rate', 429, 'Too many messages. Please wait a minute and try again.');

    let data;
    try { data = await request.formData(); } catch { return fail(400, 'The form could not be read.'); }
    const read = key => { const value = data.get(key); return typeof value === 'string' ? value.trim() : ''; };
    if (read('_honey')) {
      console.log('contact dropped: honeypot');
      return done();
    }
    const elapsed = read('_elapsed');
    if (elapsed && !(Number(elapsed) >= MIN_FILL_MS)) return reject('timing', 422, 'That was quick. Please take a second and try again.');

    const fields = {};
    for (const [key, max] of Object.entries(LIMITS)) {
      fields[key] = read(key);
      if (fields[key].length > max) return fail(400, `The ${key} is too long.`);
    }
    if (!fields.name || !fields.message) return fail(400, 'Please fill in your name and project details.');
    if (!EMAIL.test(fields.email)) return fail(400, 'Please check your email address.');
    if ([fields.name, fields.service].some(value => CONTROL.test(value))) return reject('control', 400, 'Please check your name and selected service.');
    if (fields.service && !SERVICES.includes(fields.service)) return reject('service', 400, 'Please pick a service from the list.');
    if (NAME_URL.test(fields.name)) return reject('name-url', 422, 'Please leave web addresses out of the name field. Links are welcome in the project details.');
    const text = `${fields.name}\n${fields.message}`;
    if (blocked.test(text) || SIGNATURES.test(text)) return reject('signature', 422, 'The spam filter blocked this message.');
    if (SOLICITATION.filter(pattern => pattern.test(fields.message)).length >= 3) return reject('solicitation', 422, 'The spam filter blocked this message.');
    if ((fields.message.match(/https?:\/\//gi) || []).length > MAX_LINKS) return reject('links', 422, 'That message has too many links.');

    if (env.TURNSTILE_SECRET) {
      const token = read('cf-turnstile-response');
      if (!token || token.length > 2048) return reject('turnstile-missing', 403, 'Please complete the human check.');
      try {
        if (!await humanVerified(env.TURNSTILE_SECRET, token, ip)) return reject('turnstile-failed', 403, 'The human check failed. Please try again.');
      } catch {
        console.error('Turnstile verification unavailable');
        return fail(503, 'The human check is unavailable right now.');
      }
    }

    const cache = globalThis.caches?.default;
    const seen = cache && await duplicateKey(url.origin, fields);
    if (cache && await cache.match(seen)) {
      console.log('contact dropped: duplicate');
      return done();
    }

    try {
      await env.EMAIL.send({
        to: env.CONTACT_TO,
        from: { name: 'Red Bark Studios website', email: 'contact-form@redbarkstudios.com' },
        replyTo: fields.email,
        subject: 'New project enquiry - Red Bark Studios',
        text: `Name: ${fields.name}\nEmail: ${fields.email}\nNeeds: ${fields.service || 'Not given'}\n\n${fields.message}\n`,
      });
    } catch (error) {
      console.error('Contact email failed', error.code || error.name);
      return fail(502, 'Your message could not be sent.');
    }
    if (cache) await cache.put(seen, new Response('1', { headers: { 'Cache-Control': 'max-age=3600' } }));
    return done();
  },
};
