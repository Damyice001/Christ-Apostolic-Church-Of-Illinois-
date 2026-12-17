# Christ-Apostolic-Church-Of-Illinois
Repository created by GitHub Copilot on user request

## Contact form (Resend email API)

The contact form on `visit.html` posts to the Netlify function
`netlify/functions/contact.mjs`, which emails each message to
`cacsouthexchange01@gmail.com` through the Resend API, with the visitor's address
as the reply-to. GitHub Pages cannot run the function, so host the site on
Netlify (Add new site > Import from GitHub).

In Netlify, under **Site configuration > Environment variables**, set:

- `RESEND_API_KEY`: an API key from resend.com (mark it as a secret).
- `CONTACT_FROM_EMAIL`: the sender address. Before you verify a domain with
  Resend, use `Christ Apostolic Church <onboarding@resend.dev>`; that test
  sender only delivers to the email address the Resend account was created
  with, so create the Resend account with `cacsouthexchange01@gmail.com`. Once a
  domain is verified in Resend, switch to an address on that domain.
- `CONTACT_TO_EMAIL` (optional): where messages are sent. Defaults to
  `cacsouthexchange01@gmail.com`.
- `CONTACT_ALLOWED_ORIGINS` (optional): extra site addresses allowed to use
  the form, comma-separated. The site the function runs on is always allowed.

Redeploy after changing environment variables. Run `node --test tests/` to
test the function.
