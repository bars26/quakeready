import type { Metadata } from 'next';
import { adminClient } from '@/lib/admin';
import { Footer, Header } from '@/components/Shell';
import { PlanView, type PlanViewData } from '@/components/PlanView';
import { SharedMissing, PrintButton } from '@/components/SharedBits';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Family plan — QuakeReady', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function loadShared(token: string): Promise<PlanViewData | null> {
  if (!UUID.test(token)) return null;
  // Only a plan whose owner turned sharing on, matched by its unguessable token, and only the plan's own fields.
  const { data, error } = await adminClient()
    .from('family_plans')
    .select('household_name, meeting_near, meeting_area, meeting_far, contacts, members, notes, updated_at')
    .eq('share_token', token)
    .eq('share_enabled', true)
    .maybeSingle();
  if (error) throw new Error(`shared plan lookup failed: ${error.code}`);
  return (data as PlanViewData | null) ?? null;
}

export default async function SharedPlan({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const plan = await loadShared(token);
  return (
    <div className="flex min-h-screen flex-col">
      <Header right={plan && <PrintButton />} />
      <main className="mx-auto w-full max-w-4xl px-4 py-8">{plan ? <PlanView plan={plan} /> : <SharedMissing />}</main>
      <Footer />
    </div>
  );
}
