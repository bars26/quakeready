# Amplify Your Ideas — submission checklist (QuakeReady)

Deadline: the rules say **2027-01-30 23:59 PT**, but the overview page says projects are due **January 15** and judging starts January 16. Aim for **2027-01-15 23:59 PT** (2027-01-16 10:59 Istanbul). Category: **#social-good**.

First: press **Join** on the hackathon page with your builder.aws.com profile.

## Product
- [x] Live on Amplify Gen 3 (Basic plan, eu-north-1): https://quakeready.amplify.app
- [x] Sign-up / sign-in with email verification; per-user data behind row level security (two-user check: ALL OK)
- [x] Go-bag checklist from household profile, AFAD cited in-app
- [x] Supplies with quantities + expiry; daily reminder job (Lambda + EventBridge Scheduler + SES)
- [ ] Real reminder email received end-to-end on production
- [x] Family plan + read-only share link, works offline (PWA)
- [x] Plain Amazon.com.tr search links (no affiliate tag, labelled)
- [x] Turkish + English UI
- [ ] Latest fixes (hash tabs, form labels, share-page hydration) deployed to production
- [ ] Decide: request SES production access so judges can receive reminder emails (otherwise sandbox: verified addresses only — say so in the submission)

## Repository
- [x] Public repo with MIT license: https://github.com/bars26/quakeready
- [x] README: what it is, architecture, how to run/deploy, screenshots
- [x] CI green (lint, build, type-check, reminder tests)
- [x] Proof of AWS Agent Toolkit / `aws-amplify` skill use: docs/AGENT-TOOLKIT.md
- [ ] Commit docs/ARTICLE.md after review (README links to it)
- [x] No secrets or personal data committed

## Demo video (< 3 minutes)
- [ ] Record on preview with the fictional demo household
- [ ] Cover: problem (30 s) → profile → AFAD checklist → supplies + expiry → reminder email → family plan + share link offline → TR/EN → architecture + $0 cost
- [ ] Say out loud that it was made for the AWS Amplify Your Ideas Competition
- [ ] No third-party logos or copyrighted music (no Amazon/AFAD logos on screen)
- [ ] Upload **public** on YouTube; start the description with `#AWSAmplifyCompetition`; paste the link

## Builder Center article (500+ words)
- [x] Draft: docs/ARTICLE.md (~1,000 words) — overview, why it matters, aha moment, helpful resource, lessons learned, monthly cost
- [ ] Your review and edits (personal voice, facts about you)
- [x] Replace VIDEO_URL with the video link (https://youtu.be/BSDOdz-tGqo) (the article must link the live app, repo and video, and name the category)
- [ ] Publish on AWS Builder Center with the #social-good tag, add cover image (docs/screenshots)

## Submission form
- [ ] Project name, one-line description, category #social-good
- [ ] Live URL, repo URL, video URL, article URL
- [ ] Submit before the deadline and keep the confirmation

## After submitting
- [ ] Keep the free-plan backend awake (daily reminder job reads it) and watch backend-compute hours
- [ ] Delete preview QA users once the video is done

## YouTube description draft

```
#AWSAmplifyCompetition

QuakeReady is an earthquake go-bag planner for families in Türkiye, built for the AWS Amplify Your Ideas Competition (category: #social-good).

It builds a go-bag checklist from AFAD's official guidance for your household, shows how many of the first 72 hours your water and food cover, emails you 30 and 7 days before supplies expire, and keeps a family plan you can share by link that still opens offline.

Live app: https://quakeready.amplify.app
Code: https://github.com/bars26/quakeready
Built on AWS Amplify Gen 3 (free Basic plan) with AWS Lambda, EventBridge Scheduler and Amazon SES, using Claude Code and the aws-amplify skill in the AWS Agent Toolkit.
```
