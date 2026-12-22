const BLOCKED = ['casino', 'viagra', 'cialis', 'porn', 'escort', 'payday loan', 'loan offer', 'guest post', 'link building', 'backlinks', 'dear sir/madam', 'investment opportunity', 'cheap seo', 'buy followers', 'mail order bride'];
const blocked = new RegExp(`\\b(${BLOCKED.join('|')})\\b`, 'i');
const LIMITS = { name: 100, email: 254, service: 60, message: 5000 };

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
    const origin = request.headers.get('Origin');
    if (origin && origin !== url.origin) return fail(403, 'Please use the form on redbarkstudios.com.');
    if (Number(request.headers.get('Content-Length')) > 50000) return fail(413, 'That message is too long.');

    const { success } = await env.LIMIT.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return fail(429, 'Too many messages. Please wait a minute and try again.');

    let data;
    try { data = await request.formData(); } catch { return fail(400, 'The form could not be read.'); }
    const read = key => { const value = data.get(key); return typeof value === 'string' ? value.trim() : ''; };
    if (read('_honey')) return done();

    const fields = {};
    for (const [key, max] of Object.entries(LIMITS)) {
      fields[key] = read(key);
      if (fields[key].length > max) return fail(400, `The ${key} is too long.`);
    }
    if (!fields.name || !fields.message) return fail(400, 'Please fill in your name and project details.');
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(fields.email)) return fail(400, 'Please check your email address.');
    if (blocked.test(`${fields.name}\n${fields.message}`)) return fail(422, 'The spam filter blocked this message.');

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
    return done();
  },
};
