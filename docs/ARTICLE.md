# QuakeReady: keeping an earthquake bag ready in Istanbul, for $0 a month on AWS Amplify

*Draft for AWS Builder Center · #social-good · Amplify Your Ideas*

## Overview

QuakeReady is a small web app for one job: making sure a household's earthquake go-bag is actually ready on the day it is needed. You tell it who lives in your home — adults, children, babies, older people, anyone on regular medication, pets — and it builds a go-bag checklist from the official guidance of AFAD, Türkiye's Disaster and Emergency Management Presidency. You log what you already have, with quantities and expiry dates. The bag tab turns that into one number a family can act on: how many of the first 72 hours your water and food actually cover ("48 of 72 hours") — the measure I use for impact. Anyone can try the checklist on the home page without an account, and see a sample family plan. A daily job emails you 30 days and 7 days before water, food, medicine or batteries expire, and on the day. A family plan page holds three meeting points, emergency contacts (including an out-of-town contact) and each person's medication and allergy notes; you can share it with your family as a read-only link that still opens when the network is down.

- **Category:** #social-good
- **Live app:** https://quakeready.amplify.app (Turkish and English)
- **Code:** https://github.com/bars26/quakeready (MIT)
- **Demo video:** https://youtu.be/BSDOdz-tGqo

## Why it matters

I live in Istanbul. Every few years a strong earthquake reminds the city that the North Anatolian Fault runs just south of it, and every time, people buy a bag. AFAD's advice is clear: a bag that covers the first 72 hours until help arrives, kept where you can grab it, with water, long-lasting food, copies of important documents, a whistle, a radio, a flashlight, spare batteries, a first-aid kit — and the needs of the babies, older people, disabled people and pets you are responsible for.

The hard part is not buying the bag. It is the second year. The water bottles pass their date, the canned food expires, the batteries are flat, the baby has moved on from that formula, grandmother's medication changed, and nobody remembers which park was the meeting point. A one-page PDF cannot notice any of that. A tiny app with a database, sign-in and a daily email can.

So the app is deliberately narrow. Every checklist item shows whether it is on AFAD's list or is a concrete suggestion for one of the groups AFAD names; where AFAD gives no amount (it doesn't for water), the amount says where it comes from. The "find on Amazon.com.tr" links for missing items are plain searches with no affiliate tag, labelled as a convenience.

## How it is built

- **AWS Amplify Gen 3** hosts the Next.js 16 app (server-rendered through the Amplify Next.js adapter) and its backend: managed Postgres, email-and-password sign-in with required email verification, and a PostgREST-style Data API. One `amplify.jsonc` file and a folder of SQL migrations describe it all.
- **Row level security** on every table. Each user reads and writes only their own rows; the anonymous key gets nothing. I checked it with two test users: user B sees none of user A's rows and cannot update them.
- **Shared plans** are read by server code as `service_role`, signed with the deployment's own AWS role — no secret key anywhere — and filtered to one plan whose owner turned sharing on, by an unguessable token they can rotate.
- **Reminders**: a Lambda function started at 09:00 Istanbul time by **EventBridge Scheduler** reads due items through the same Data API and sends one digest per user through **Amazon SES**. Its IAM role can do exactly three things: write its own logs, connect to this app's backend branches, and send email from one verified address.
- **Offline**: a service worker caches the app shell and every shared plan you open; the app keeps your last data on the device.

## The aha moment

I built it with Claude Code and the AWS Agent Toolkit's `aws-amplify` skill, and the most useful thing the skill did was say *no* at the right time.

My first plan was to send reminder emails from the app's own server code. The skill's reference pointed out two things I had missed: Amplify Gen 3 has no scheduled jobs, and calling SES from app code would mean switching the environment's role from the default *scoped* permissions to *full* — which, on the role the CLI creates, means `PowerUserAccess` for my web server. Instead, the app stayed scoped and the reminders moved to a separate Lambda with a three-statement policy. The web app can't send email at all, and the email job can't touch anything but this app's backend.

The second surprise was a happy one. On the free plan, a backend that no one uses for seven days is paused. A preparedness app is exactly the kind of thing people open twice a year. The daily reminder job reads the database every morning, so the backend never sits idle long enough to pause — the feature that keeps the bag fresh also keeps the app awake.

## A helpful resource

The `aws-amplify` skill's "page with sign-in" recipe (in the AWS Agent Toolkit) was the single most useful document: table, grants, RLS policies, trusted origins, the browser client, and a two-user check script, in order. It also explained a detail that would have cost me an evening: a deployed backend lives on its own host, so the browser keeps the session in token mode, and an emailed verification link returns to the site's root page with a one-time code — so the root page must create the client, or the user comes back signed out.

## Lessons learned

1. **Start from the data rules, not the screens.** Writing the four tables with their policies first made every later screen simple: the client just reads "its" rows.
2. **No Docker? Develop against a cloud preview.** My 8 GB laptop has no Docker, so I deployed a `preview` environment on the first hour and pointed the dev build at it. Deploys took under a minute.
3. **Keep production separate from day one.** The preview backend trusts `localhost` for development; production does not, through a per-environment `backend.auth` block.
4. **Cite your sources in the product.** For safety advice, users and judges should be able to see which line came from AFAD and which from us.
5. **Plan for the free plan's shape.** Budget for idle pauses and monthly compute hours, not just requests.

## Monthly running cost

Everything runs on the AWS Free plan in `eu-north-1` (Stockholm), the Region my AWS project is assigned.

| Service | What QuakeReady uses | Monthly cost |
|---|---|---|
| Amplify Gen 3, Basic plan | Hosting, SSR compute, CDN, backend (Postgres, auth, Data API); two environments (preview, production) | $0 (Basic plan: $0/month with monthly allowances such as 100 GB data transfer, 1 million CDN requests, 5 vCPU-hours of compute and 100 backend-compute hours per backend) |
| AWS Lambda | 2 invocations a day (one per environment), ~2 s at 256 MB ≈ 30 GB-seconds a month | $0 (Free Tier: 400,000 GB-seconds a month) |
| EventBridge Scheduler | ~60 invocations a month | $0 (Free Tier: 14 million a month) |
| Amazon SES | At most one digest per user per day, only when something is about to expire | $0 at this size; $0.10 per 1,000 emails beyond the free allowance |
| CloudWatch Logs | A few KB of Lambda logs a day | $0 |
| **Total** | | **$0.00 / month** |

If the app grew to 10,000 households, the expensive part would still be small: even if every household got two reminder emails a month, SES would cost about $2. The first real limit would be the Basic plan's backend-compute hours, which is the point where moving to a paid Amplify plan would make sense.

