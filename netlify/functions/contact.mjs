// Where messages go. Set CONTACT_TO_EMAIL in Netlify to change it without editing code.
const DEFAULT_CHURCH_EMAIL = 'cacsouthexchange01@gmail.com';
const ALLOWED_REASONS = new Set([
  'Planning a visit',
  'Prayer request',
  'Biblical question',
  'General enquiry',
  'Speaking / ministry invitation',
  'Other'
]);
const MAX_BODY_LENGTH = 10000;

function jsonResponse(status, body, origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers.Vary = 'Origin';
  }
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

function allowedOrigins() {
  return (process.env.CONTACT_ALLOWED_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
}

export default async function contact(request) {
  const origin = request.headers.get('origin');
  // The site's own address is always allowed; CONTACT_ALLOWED_ORIGINS adds others.
  const origins = [new URL(request.url).origin, ...allowedOrigins()];
  if (!origin || !origins.includes(origin)) {
    return jsonResponse(403, { error: 'This website is not allowed to submit this form.' });
  }

  if (request.method === 'OPTIONS') {
    return jsonResponse(204, {}, origin);
  }
  if (request.method !== 'POST') {
    return jsonResponse(405, { error: 'Method not allowed.' }, origin);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error('Contact form email is not configured in the Netlify environment.');
    return jsonResponse(503, { error: 'Email delivery is not configured.' }, origin);
  }
  if (from.includes('\r') || from.includes('\n')) {
    console.error('CONTACT_FROM_EMAIL must not contain line breaks.');
    return jsonResponse(503, { error: 'Email delivery is not configured correctly.' }, origin);
  }

  const contentLength = Number(request.headers.get('content-length') || 0);
  if (contentLength > MAX_BODY_LENGTH) {
    return jsonResponse(413, { error: 'The submitted message is too long.' }, origin);
  }

  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY_LENGTH) {
    return jsonResponse(413, { error: 'The submitted message is too long.' }, origin);
  }

  let submitted;
  try {
    submitted = JSON.parse(rawBody);
  } catch {
    return jsonResponse(400, { error: 'Please submit a valid message.' }, origin);
  }

  if (!submitted || typeof submitted !== 'object' || Array.isArray(submitted)) {
    return jsonResponse(400, { error: 'Please submit a valid message.' }, origin);
  }
  if (typeof submitted.website === 'string' && submitted.website.trim()) {
    return jsonResponse(400, { error: 'Please submit a valid message.' }, origin);
  }

  const firstName = typeof submitted.firstName === 'string' ? submitted.firstName.trim() : '';
  const lastName = typeof submitted.lastName === 'string' ? submitted.lastName.trim() : '';
  const email = typeof submitted.email === 'string' ? submitted.email.trim() : '';
  const reason = typeof submitted.reason === 'string' ? submitted.reason.trim() : '';
  const message = typeof submitted.message === 'string' ? submitted.message.trim() : '';
  if (
    !firstName || firstName.length > 100 ||
    !lastName || lastName.length > 100 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
    !ALLOWED_REASONS.has(reason) ||
    !message || message.length > 5000
  ) {
    return jsonResponse(400, { error: 'Please check the form and try again.' }, origin);
  }

  const subject = reason === 'Biblical question'
    ? 'Biblical Question - Website message'
    : `${reason} - Website message`;
  const text = [
    `Name: ${firstName} ${lastName}`,
    `Email: ${email}`,
    `Reason: ${reason}`,
    '',
    message
  ].join('\n');

  let resendResponse;
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from,
        to: [(process.env.CONTACT_TO_EMAIL || DEFAULT_CHURCH_EMAIL).trim()],
        reply_to: email,
        subject,
        text
      })
    });
  } catch (error) {
    console.error('Contact form could not reach Resend.', error);
    return jsonResponse(502, { error: 'Email delivery is temporarily unavailable.' }, origin);
  }

  if (!resendResponse.ok) {
    console.error(`Resend rejected the contact email with status ${resendResponse.status}.`);
    return jsonResponse(502, { error: 'Email delivery is temporarily unavailable.' }, origin);
  }

  return jsonResponse(200, { sent: true }, origin);
}
