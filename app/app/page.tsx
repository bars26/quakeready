'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { backend } from '@/lib/backend';
import { useI18n, type Key } from '@/lib/i18n';
import { Footer, Header } from '@/components/Shell';
import { clearCache, loadAll, readCache, writeCache, type AppData } from '@/lib/data';
import { HouseholdTab } from '@/components/HouseholdTab';
import { BagTab } from '@/components/BagTab';
import { StockTab } from '@/components/StockTab';
import { PlanTab } from '@/components/PlanTab';

type Tab = 'household' | 'bag' | 'stock' | 'plan';
const TABS: [Tab, Key][] = [['household', 'tabHousehold'], ['bag', 'tabBag'], ['stock', 'tabStock'], ['plan', 'tabPlan']];

export default function AppPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [uid, setUid] = useState<string | null>(null);
  const [email, setEmail] = useState<string>('');
  const [data, setData] = useState<AppData | null>(null);
  const [offline, setOffline] = useState(false);
  const [tab, setTab] = useState<Tab>('household');

  const refresh = useCallback(async (userId: string) => {
    try {
      const fresh = await loadAll();
      setData(fresh);
      setOffline(false);
      writeCache(userId, fresh);
    } catch {
      const cached = readCache(userId);
      if (cached) setData(cached);
      setOffline(true);
    }
  }, []);

  // The tab lives in the URL hash so links like /app#plan (and the reminder email's /app#stock) open the right tab.
  useEffect(() => {
    const fromHash = () => {
      const h = location.hash.slice(1) as Tab;
      if (TABS.some(([k]) => k === h)) setTab(h);
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  useEffect(() => {
    let live = true;
    backend().auth.getSession().then(({ data: s, error }) => {
      if (!live) return;
      const user = s?.session?.user;
      if (user) {
        setUid(user.id);
        setEmail(user.email ?? '');
        localStorage.setItem('qr.lastUid', user.id);
        refresh(user.id);
      } else if (error && (error as { status?: number }).status === 0) {
        // Offline: show the last saved data for the last user on this device.
        const last = localStorage.getItem('qr.lastUid');
        const cached = last ? readCache(last) : null;
        if (last && cached) { setUid(last); setData(cached); setOffline(true); }
        else router.replace('/');
      } else router.replace('/');
    }).catch(() => {
      const last = localStorage.getItem('qr.lastUid');
      const cached = last ? readCache(last) : null;
      if (live && last && cached) { setUid(last); setData(cached); setOffline(true); }
    });
    return () => { live = false; };
  }, [refresh, router]);

  async function signOut() {
    await backend().auth.signOut();
    if (uid) clearCache(uid);
    localStorage.removeItem('qr.lastUid');
    router.replace('/');
  }

  const go = (k: Tab) => { setTab(k); history.replaceState(null, '', `#${k}`); };

  return (
    <div className="flex min-h-screen flex-col">
      <Header right={uid && <button className="btn-ghost" onClick={signOut}>{t('signOut')}</button>} />
      {offline && <div className="no-print bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">{t('offlineNow')}</div>}
      <nav className="no-print sticky top-0 z-10 border-b border-line bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4">
          {TABS.map(([k, label]) => (
            <button
              key={k}
              onClick={() => go(k)}
              className={`whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium transition ${tab === k ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      </nav>
      <main className="mx-auto w-full max-w-5xl px-4 py-6">
        {!data || !uid ? (
          <p className="text-muted">{t('checking')}</p>
        ) : (
          <>
            {tab === 'household' && <HouseholdTab uid={uid} email={email} data={data} offline={offline} onChange={() => refresh(uid)} onGoBag={() => go('bag')} />}
            {tab === 'bag' && <BagTab data={data} offline={offline} onChange={() => refresh(uid)} />}
            {tab === 'stock' && <StockTab data={data} offline={offline} onChange={() => refresh(uid)} />}
            {tab === 'plan' && <PlanTab uid={uid} data={data} offline={offline} onChange={() => refresh(uid)} />}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
