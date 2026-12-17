import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import contact from '../netlify/functions/contact.mjs';

const originalFetch = globalThis.fetch;
const originalEnvironment = {
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
  CONTACT_ALLOWED_ORIGINS: process.env.CONTACT_ALLOWED_ORIGINS
};

afterEach(() => {
  globalThis.fetch = originalFetch;
  Object.entries(originalEnvironment).forEach(([key, value]) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  });
});

function configureEmail() {
  process.env.RESEND_API_KEY = 'test-key';
  process.env.CONTACT_FROM_EMAIL = 'Church <website@example.org>';
  process.env.CONTACT_ALLOWED_ORIGINS = 'https://christapostolicillinois.org';
}

function createRequest(body, origin = 'https://christapostolicillinois.org') {
  return new Request('https://example.netlify.app/.netlify/functions/contact', {
    method: 'POST',
    headers: {
      Origin: origin,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
}

const validSubmission = {
  firstName: 'Test',
  lastName: 'Visitor',
  email: 'visitor@example.com',
  reason: 'Planning a visit',
  message: 'I would like to visit this Sunday.',
  website: ''
};

test('sends valid messages only to the church and sets the visitor as reply-to', async () => {
  configureEmail();
  let sentEmail;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails');
    sentEmail = JSON.parse(options.body);
    return new Response('{"id":"test-email"}', { status: 200 });
  };

  const response = await contact(createRequest(validSubmission));
  assert.equal(response.status, 200);
  assert.deepEqual(sentEmail.to, ['cacsouthexchange01@gmail.com']);
  assert.equal(sentEmail.reply_to, 'visitor@example.com');
  assert.equal(sentEmail.from, 'Church <website@example.org>');
});

test('rejects submissions from unapproved origins without contacting Resend', async () => {
  configureEmail();
  let resendCalled = false;
  globalThis.fetch = async () => {
    resendCalled = true;
    return new Response('{}', { status: 200 });
  };

  const response = await contact(createRequest(validSubmission, 'https://attacker.example'));
  assert.equal(response.status, 403);
  assert.equal(resendCalled, false);
});

test('allows preflight requests from the configured website origin', async () => {
  configureEmail();
  const response = await contact(new Request('https://example.netlify.app/.netlify/functions/contact', {
    method: 'OPTIONS',
    headers: { Origin: 'https://christapostolicillinois.org' }
  }));
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('access-control-allow-origin'), 'https://christapostolicillinois.org');
});

test('rejects invalid form values without contacting Resend', async () => {
  configureEmail();
  let resendCalled = false;
  globalThis.fetch = async () => {
    resendCalled = true;
    return new Response('{}', { status: 200 });
  };

  const response = await contact(createRequest({ ...validSubmission, reason: 'Unexpected reason' }));
  assert.equal(response.status, 400);
  assert.equal(resendCalled, false);
});

test('accepts messages from the site the function is hosted on without extra configuration', async () => {
  configureEmail();
  delete process.env.CONTACT_ALLOWED_ORIGINS;
  globalThis.fetch = async () => new Response('{}', { status: 200 });
  const response = await contact(createRequest(validSubmission, 'https://example.netlify.app'));
  assert.equal(response.status, 200);
});
