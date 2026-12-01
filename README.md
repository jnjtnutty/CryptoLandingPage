# Vela

Responsive private-beta landing page built with Next.js App Router. The wallet screens are illustrative. Transfer values live in `app/phone.jsx`. Matched WebP and PNG artwork, the social card and brand assets live in `public/images`.

## Run locally

Use Node 22 LTS or newer. Run `npm ci`, copy `.env.example` to `.env.local`, and run `npm run dev`. Open http://localhost:3000. For a production build run `npm run build` and `npm start`.

## Waitlist setup

Set the server-only Mailchimp key, server prefix (for example us1), and audience ID for **Wallet waitlist**. The route upserts the normalized email and applies the waitlist and source tags. Both operations must succeed before the visitor sees confirmation. Missing credentials show the retry state. Double opt-in defaults to false. Set MAILCHIMP_DOUBLE_OPT_IN=true to show inbox confirmation instructions and suppress the immediate signup success event. Measuring confirmed double opt-ins requires a downstream Mailchimp confirmation integration.

Set PRIVACY_URL and CONTACT_EMAIL when approved. Set SITE_URL to the production origin for social preview links. Forms support native HTML POST when JavaScript is disabled.

## Measurement

Browser events are pushed to window.dataLayer without email addresses. Connect the approved analytics destination to consume them. Header clicks attribute the next closing-form submission to header. Tour step events use hero as the default page entry source. Add deployment-level rate limiting before public launch.
