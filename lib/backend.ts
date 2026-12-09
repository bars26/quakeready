'use client';

import { createClient } from '@aws-amplifygen3/backend-client-js';

// One client per page, created on first use in browser code only.
// The URL and publishable key are inlined at build (next.config.ts `env`); both are safe in the browser.
// Built-in auth emails exist in English, Spanish and Chinese only, so they go out in English.
let client: ReturnType<typeof createClient> | undefined;

export function backend() {
  if (!client) {
    client = createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!);
  }
  return client;
}
