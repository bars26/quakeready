# How the AWS Agent Toolkit built QuakeReady

The hackathon asks for proof that the **AWS Agent Toolkit `aws-amplify` skill** was used to build the app. This is the record, written as the work happened (2026-12-09, Claude Code with the AWS Agent Toolkit installed for Claude Code, AWS MCP server `aws-mcp`).

## Setup

- AWS Agent Toolkit installed for Claude Code: 28 AWS skills in `~/.claude/skills/`, among them `aws-amplify` (skill metadata `{"version": "v3"}`, `SKILL.md` frontmatter `version: 3`).
- AWS MCP server (`aws-mcp`) registered with the project's CLI profile.
- Project rules from the Toolkit's starter file are in [`CLAUDE.md`](../CLAUDE.md) between the `BEGIN/END AWS Agent Toolkit rules` markers (help level MEDIUM).

## Where the skill was loaded and used

1. **Loaded twice**: from the local install (`~/.claude/skills/aws-amplify/SKILL.md` and its `references/`), and through the AWS MCP server: `aws___search_documentation` with topic `agent_skills` returned `skill_name: aws-amplify` as the first match for "deploy web app with sign-in and database".
2. **Decided Gen 3** ("Nothing, or no project: Gen 3 with its database and sign-in"), with the Next.js adapter (Next.js 16.5.1 is inside the adapter's supported range).
3. **No Docker on this machine** → the skill's rule "If Docker isn't available, say so and offer the cloud" → the user approved a `preview` deployment, and development ran against that cloud backend.
4. **Scaffolded the backend** with `aws amplifygen3 local init --type fullstack --app quakeready` (wrote `amplify.jsonc`, `migrations/`, `.secrets/`, installed `@aws-amplifygen3/backend-client-js`, `auth-js`, `postgrest-js`, `db-js`).
5. **Schema** written from the skill's migration template (`references/backend-migrations-create.md`): owner columns `text default auth.uid()` referencing `auth."user"`, `enable row level security`, four owner-only policies per table using `(select auth.uid())`, explicit grants. [`migrations/20261209200000_create_household_tables.sql`](../migrations/20261209200000_create_household_tables.sql)
6. **Sign-in** from `references/backend-page-with-login.md` and `backend-sdk-auth.md`: `backend.auth` in `amplify.jsonc` with `appName`, `requireEmailVerification`, `minPasswordLength`; the browser client created on the root page so the emailed verification link's one-time code is exchanged; preview-only `trustedOrigins` for `localhost:3000`, kept out of production with `env.preview.backend.auth`.
7. **Server-side reads** from `references/backend-sdk-admin.md`: the share page reads one plan as `service_role` with `createClient(url, { awsCredentialsProvider })`, allowed by the deployment's scoped session policy (`amplifygen3:Connect`), no secret key.
8. **Reminders**: `references/backend-available.md` says Gen 3 has no cron ("a scheduled job outside the backend calling the Data API") and that app email needs SES, whose API from app code would need `full` role-permissions mode. So the app stayed in the default `scoped` mode and the reminders run in a separate Lambda with its own least-privilege role (`amplifygen3:Connect` on this app's branches + `ses:SendEmail` from one address), started by EventBridge Scheduler. The skill also noted that a free-plan backend pauses after 7 idle days; the daily job keeps it in use.
9. **Free-plan check** before each new service, as the Toolkit's project rules require: `aws freetier get-account-plan-state` (FREE, ACTIVE) and the AWS MCP `aws___read_documentation` of the "Supported AWS services" page (Amplify, Lambda, EventBridge, SES are in the Free Tier list).
10. **Security** from the skill's "Security Considerations": CSP with the backend origin in `connect-src`, HSTS, frame denial in `next.config.ts`; RLS on every table; `.secrets/` and `.env*` never committed.
11. **Deploys** with `aws amplifygen3 deploy` (preview, the default) and, after the user's explicit yes, `aws amplifygen3 deploy -e production` (the skill's Critical Rule 3).

## Deployment log excerpts

Account IDs are left out.

```
$ aws amplifygen3 deploy --app quakeready
Deploying to App "quakeready"
→ App "quakeready" not found in account …; creating it...
→ Creating IAM roles for "quakeready"...
DeploymentID ekiaagh6i8 created in Environment preview!
  ✓ Migrations applied in 21s (1 applied)
  ✓ Built in 17s
  ✓ Deployed in 9.2s
  ✓ Deployment succeeded! (50s)
✓ Backend READY on branch source-upload: 1 migration applied (20261209200000_create_household_tables); /health answers 200 after 1s
Using an AI coding agent? Install the Amplify Gen 3 skill so the agent knows the Gen 3 commands and config:
  aws agent-toolkit add-skill --skill-name aws-amplify
```

## Verification done with the skill's checks

- Anonymous key against every table: `401 42501` (no grant to `anon`).
- [`scripts/check-rls.mjs`](../scripts/check-rls.mjs) with two test users on the preview backend: user B sees 0 of user A's rows in all four tables and cannot update them.
- Browser walk-through on the deployed preview: sign-in, household save, checklist, "I have this" with an expiry date (status "expiring soon"), family plan save, share link served by the server route, service worker caching the shared plan for offline use.
- Reminder Lambda dry run against the preview backend as `service_role`.
