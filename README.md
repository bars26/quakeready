# QuakeReady

**An earthquake go-bag planner for households in Türkiye.** Tell it who lives in your home and it builds a go-bag checklist from AFAD's official guidance, tracks what you already have with quantities and expiry dates, emails you before water, food, medicine and batteries go off, and keeps a family disaster plan you can share by link and open without internet.

Built for the AWS **Amplify Your Ideas** hackathon, category **#social-good**. Hosted on AWS Amplify Gen 3 (free Basic plan) in `eu-north-1`.

- Live app: https://quakeready.amplify.app
- Turkish and English UI (Turkish first; switch at the top right)

![QuakeReady go-bag checklist](docs/screenshots/bag.png)

## Why

Istanbul sits next to the North Anatolian Fault. AFAD (Türkiye's Disaster and Emergency Management Presidency) asks every household to keep a bag that covers the **first 72 hours** until help arrives, and to plan where the family meets and whom it calls. Most families buy a bag once and forget it: the water and food expire, the batteries die, the baby outgrows the formula, and nobody remembers the meeting point. QuakeReady turns AFAD's one-page list into a checklist sized to *your* household and keeps it current.

## What it does

| | |
|---|---|
| **Try without an account** | The home page builds the checklist for any household on the spot (it is a pure function, no backend), and links to a sample family plan with made-up data. |
| **Household profile** | Adults, children, babies, older people, people on regular medication, disabled members and pets. |
| **Go-bag checklist** | Generated from the profile. Every item says whether it is on AFAD's list or is our concrete suggestion for a group AFAD says the bag must cover (babies, elderly, disabled people, pets). Where AFAD gives no amount, the amount names its basis (water: Ready.gov, ~4 L per person per day). |
| **How many hours it lasts** | The bag tab turns the water and food you have into hours of the first 72 that they cover, for your household size. |
| **Supplies with expiry dates** | "I have this" from the checklist, or add anything. Status per item: done, short, missing, expiring soon, expired. |
| **Email reminders** | A daily job emails each user one digest **30 days** and **7 days** before an item expires, and on the day. Each threshold is sent once per expiry date; replacing an item (new date) starts over. The supplies tab lists the next emails the job will send. |
| **Family plan** | Three meeting points (right outside home, the official AFAD assembly area with a link to the e-Devlet lookup, a place outside the neighbourhood), emergency contacts with an out-of-town contact, and per-person medication, allergy and blood-type notes. |
| **Read-only share link** | Turn sharing on and send the link (copy or WhatsApp). The link uses an unguessable token, can be rotated, and stops working when sharing is turned off. |
| **Offline** | A service worker caches the app shell and every shared plan you have opened, and the app keeps your last data on the device, so the plan opens when the network is down. Printable. |
| **Find on Amazon.com.tr** | Optional plain search link for missing items: no affiliate tag, labelled as a convenience, not an ad. |

Sources are cited in the app footer:
- AFAD, [Afet ve Acil Durum Çantası Nasıl Hazırlanmalı?](https://www.afad.gov.tr/afet-ve-acil-durum-cantasi-nasil-hazirlanmali)
- e-Devlet, [Acil Toplanma Alanı Sorgulama](https://www.turkiye.gov.tr/afet-ve-acil-durum-yonetimi-acil-toplanma-alani-sorgulama)
- Ready.gov, [Water](https://www.ready.gov/water) (amount of water only)

## Architecture

```
Browser (Next.js 16, PWA)
  │  sign-in, own rows only (RLS)              ┌──────────────────────────────┐
  ├──────────────────────────────────────────► │ Amplify Gen 3 backend        │
  │                                            │  Postgres + auth + Data API  │
  │  /share/<token> (server-rendered)          │  RLS on every table          │
  └─► Next.js server code ── service_role ───► │                              │
        (SigV4, reads one shared plan)         └──────────────▲───────────────┘
                                                              │ service_role (SigV4)
EventBridge Scheduler (09:00 Europe/Istanbul) ─► Lambda ──────┘
                                                   └─► Amazon SES (digest email)
```

- **Amplify Gen 3** hosts the Next.js app (SSR via the Amplify Next.js adapter) and the backend: managed Postgres, email/password sign-in with required email verification, and a PostgREST-compatible Data API.
- **Row level security** on all four tables (`profiles`, `family_plans`, `supplies`, `reminder_log`): each user reads and writes only their own rows; the anonymous key gets nothing. See [`migrations/`](migrations/).
- **Shared plans** are read by server code as `service_role` (signed with the deployment's AWS role, no secret key), filtered to one plan whose owner turned sharing on.
- **Reminders**: Gen 3 has no scheduled jobs, so a small Lambda ([`reminders/`](reminders/)) runs daily from EventBridge Scheduler, reads due items as `service_role` through the Data API, and sends through SES. Its IAM role can only connect to this app's backend branches and send from one verified address ([`infra/`](infra/)). The daily read also keeps the free-plan backend from pausing after 7 idle days.
- **Security headers**: CSP limited to the site and its backend, HSTS, `X-Frame-Options: DENY`, no-referrer on share pages, share pages `noindex`.

## Running it yourself

Requirements: Node.js 22.12+, AWS CLI v2 (latest; `aws amplifygen3` ships with it), an AWS account where Amplify Gen 3 is available.

```bash
git clone https://github.com/bars26/quakeready && cd quakeready
npm ci
aws login                                   # or any AWS credentials
aws amplifygen3 deploy --app quakeready     # creates the app + backend, applies migrations, deploys to "preview"
```

The deploy prints the `Visit:` URL. To develop against that backend locally, copy its URL and publishable key into `.env.local` (both are safe for browsers; never commit the file):

```bash
aws amplifygen3 deployment get --id <deployment-id> --output json   # EnvironmentVariables: AMPLIFY_BACKEND_URL, AMPLIFY_BACKEND_PUBLISHABLE_KEY
npm run dev                                                           # http://localhost:3000 (trusted by the preview backend only)
```

With Docker installed you can instead run the whole backend locally: `aws amplifygen3 local run`.

### Reminders

```bash
aws sesv2 create-email-identity --email-identity you@example.org      # click the link AWS emails you
cd reminders && npm ci && npm test && npm run build && cd ..
FROM_EMAIL=you@example.org ENV=preview BACKEND_URL=<AMPLIFY_BACKEND_URL> APP_URL=<Visit URL> ./infra/setup-reminders.sh
```

New SES accounts start in the sandbox and can only email verified addresses; request production access in the SES console before inviting other users.

### Checks

```bash
npm run lint && npx tsc --noEmit && npm run build
cd reminders && npm test                     # reminder thresholds, dates, grouping, email escaping
node scripts/check-rls.mjs                   # two test users on a preview backend: B sees none of A's rows (see the file header)
```

## Cost

Everything runs on the AWS Free plan: Amplify Gen 3 Basic (hosting + backend), Lambda (one ~2 s invocation per day per environment), EventBridge Scheduler (about 60 invocations a month), SES (a few emails a day at most). See [`docs/ARTICLE.md`](docs/ARTICLE.md) for the monthly breakdown.

## Built with the AWS Agent Toolkit

The app was built and deployed with Claude Code using the AWS Agent Toolkit's **`aws-amplify` skill** and the AWS MCP server. The skill chose Gen 3, scaffolded the backend (`aws amplifygen3 local init --type fullstack`), supplied the migration template with grants, RLS and owner policies, and drove every deploy. Evidence: [`docs/AGENT-TOOLKIT.md`](docs/AGENT-TOOLKIT.md).

## Privacy

Household data is visible only to its owner. Nothing leaves the backend unless the owner turns on the share link. "Delete all my data" on the Household tab removes the profile, supplies and plan. No analytics, no ads, no affiliate links.

## License

MIT
