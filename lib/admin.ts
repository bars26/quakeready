import 'server-only';
import { createClient } from '@aws-amplifygen3/backend-client-js';
import { fromNodeProviderChain } from '@aws-sdk/credential-providers';

// service_role client for server code only: it bypasses RLS, so every query here must
// filter to exactly the rows the caller is allowed to see.
let admin: ReturnType<typeof createClient> | undefined;
export function adminClient() {
  admin ??= createClient(process.env.AMPLIFY_BACKEND_URL!, { awsCredentialsProvider: fromNodeProviderChain() });
  return admin;
}
