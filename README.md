# left4web

The [left4craft.com](https://www.left4craft.com) website: [Next.js](https://nextjs.org/) (pages router), deployed to
**Cloudflare Workers** via [OpenNext](https://opennext.js.org/cloudflare).

## Architecture

- **Hosting**: Cloudflare Workers (`@opennextjs/cloudflare` + `wrangler`). ISR pages (`/punishments/*` and `/vote`)
  are cached in the `left4web-inc-cache` R2 bucket.
- **Database**: PlanetScale Postgres, reached through pgbouncer via a **Hyperdrive** binding. Holds
  the `patrons`, `votes` and `streaks` tables and the LiteBans data.
- **Shop**: one rank, Patron, sold monthly or forever through guest Stripe Checkout. Prices are in
  `utils/offers.js`. There are no accounts.
- **Patrons**: Stripe is the record. The webhook (`/api/stripe/webhook`) and the success page both call `refresh()`
  in `utils/patrons.js`, which reads every Patron purchase from Stripe and rewrites the `patrons` table. The proxy
  polls `/api/patrons` with `PATRON_SYNC_SECRET` and sets the rank.
- **Voting streaks**: the proxy plugin counts votes and is the only writer of `streaks`. `/vote` shows the leaderboard and
  is rebuilt at most once a minute. `/api/streak/<name>` looks up one player. A row can be older than today, so read it
  the way `utils/streaks.js` does.
- **Purchase history**: `/shop/history` emails a signed link that works for an hour. It is sent with Cloudflare's
  `send_email` binding to the address Stripe has.
- **Punishments**: LiteBans tables queried directly (`utils/litebans.js`); `/api/punishments/check`
  serves the client-side ban search.

## Design system

The website uses React 19, Tailwind CSS v4 and [Ember Pixel](https://github.com/Left4Craft/design).
The lockfile pins `@left4craft/ui` to a Git commit with the compiled package.
After publishing a design update, run `npm install github:left4craft/design#<commit>` and include both npm files in the update.

Page banners are screenshots of the server, shown with `PhotoHero`. To add one, crop it to 2.4:1 with no HUD, chat, usernames or
coordinates in view, then save `<name>.webp` (1920 × 800) and `<name>-small.webp` (1200 × 500) in `public/images/banners`.
Icons come from [Lucide](https://lucide.dev), except the Discord logo from [Simple Icons](https://simpleicons.org).

## Search engines

`public/robots.txt` lists the sitemaps of this site, the wiki and the status page, so a crawl that starts here finds all three.
`public/007a21589d930d4a6b16b4510a415cfe.txt` is the [IndexNow](https://www.indexnow.org) key. It is public. The wiki serves the same file. To submit changed
pages from Ahrefs, enter the key under Crawl settings in Site Audit.

## Development

```bash
cp .dev.vars.example .dev.vars   # fill in secrets
npm ci
npm run dev                      # next dev with wrangler's local binding proxy
```

Restart `npm run dev` after editing `.dev.vars`. Set `SITE_URL` to the local origin for checkout redirects. Set `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE`
to use Wrangler's local proxy, or leave it unset to use `DATABASE_URL` directly.

Use a Stripe test key. Forward events with `stripe listen --forward-to localhost:3000/api/stripe/webhook`.
Requesting a purchase history link needs the Worker bindings, so set the Hyperdrive string or use `npm run preview`.

The Worker loads moderation records on the first
request for each page and revalidates them every five minutes.

## Spawn tour

The home page serves the Classic layout in HTML. Browsers with WebGL 2 load the interactive tour over a
still image. Reduced motion and data saving select Classic by default. Use `/?view=classic` and `/?view=3d`
to compare views, or link to a stop with a fragment such as `/#creative`.

Tour stops and their links live in `components/tour/tour.js`. Each stop needs a landscape and portrait
preview in `public/views`. The renderer loads the terrain and textures from `public/world`.
Run `npm test` for the camera and renderer checks and `node scripts/check-seo.mjs` after a production build.

## Deploy

```bash
npm run preview   # build + run the real worker locally
npm run deploy    # build + deploy to Cloudflare
```

Pushing to `main` deploys too. If a change adds a file to `migrations`, run it on the database first.

One-time setup:

1. Create the R2 bucket: `npx wrangler r2 bucket create left4web-inc-cache`.
2. Apply `migrations/*.sql` to Postgres in order. Right after `004_patrons.sql`, grant the Hyperdrive user `SELECT, INSERT, UPDATE` on `patrons`. Run `005_drop_old_shop_after_export.sql` only after exporting the old tables. `006_votes.sql` copies its grants from `patrons` and `discord_users`, so run it after that grant and once both exist.
3. Set the secrets in `.dev.vars.example`, except the database ones and `SITE_URL`, with `npx wrangler secret put`.
4. Add `left4craft.com` to Email Sending in Cloudflare Email Service. Sending to buyers needs the Workers Paid plan.
   Leave Email Routing off: Google handles incoming mail.

In Stripe:

1. Use a restricted key: Checkout Sessions and Subscriptions write; Charges, Customers and PaymentIntents read.
2. Send these events to `https://www.left4craft.com/api/stripe/webhook`: `charge.succeeded`, `charge.refunded`,
   `charge.dispute.created`, `customer.subscription.created`, `customer.subscription.updated` and
   `customer.subscription.deleted`.
3. Turn on the customer portal login link, with cancellation at the end of the period. Set `STRIPE_PORTAL_URL` to the link.
4. Limit customers to one subscription, in the Checkout settings. The portal link opens only the newest subscription of an
   email, so a buyer couldn't cancel an older one. Paying monthly for two players takes two emails.
5. Retry failed payments within one week, then cancel the subscription. Don't leave it past due.
6. Cancel subscriptions when a payment is disputed.
7. Turn on receipts for payments and refunds.

A full refund of a forever purchase removes Patron. Refunding a monthly payment doesn't: cancel the subscription too.

## Linting

[Biome](https://biomejs.dev) handles linting and formatting: `npm run lint` / `npm run lint:fix`.
