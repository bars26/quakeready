'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Locale = 'tr' | 'en';

const dict = {
  tr: {
    appName: 'QuakeReady',
    tagline: 'Hanenize göre deprem çantası, son kullanma hatırlatmaları ve çevrimdışı aile planı.',
    heroTitle: 'Deprem çantanız gerçekten hazır mı?',
    heroBody: 'Hanenizdeki kişi sayısını girin; AFAD rehberine göre bir çanta listesi çıkaralım. Elinizdekileri son kullanma tarihleriyle kaydedin, süresi dolmadan e-posta ile hatırlatalım. Aile planınızı bağlantıyla paylaşın; internet olmasa da açılsın.',
    feat1: 'Hanenize özel çanta listesi',
    feat1b: 'Bebek, yaşlı, düzenli ilaç kullanan ve evcil hayvan ihtiyaçları dahil.',
    feat2: 'Son kullanma hatırlatmaları',
    feat2b: 'Su, gıda, ilaç ve piller için 30 ve 7 gün önce e-posta.',
    feat3: 'Çevrimdışı aile planı',
    feat3b: 'Buluşma noktaları, acil kişiler, ilaç ve alerji notları; salt okunur paylaşım.',
    signIn: 'Giriş yap', signUp: 'Hesap oluştur', signOut: 'Çıkış', email: 'E-posta', password: 'Şifre', name: 'Adınız',
    forgot: 'Şifremi unuttum', sendReset: 'Sıfırlama bağlantısı gönder', resetSent: 'Bu adres kayıtlıysa bir sıfırlama bağlantısı gönderdik.',
    newPassword: 'Yeni şifre', setPassword: 'Şifreyi kaydet', passwordSaved: 'Şifre güncellendi. Şimdi giriş yapabilirsiniz.',
    checkEmail: 'Hesabınızı doğrulamak için e-postanıza bir bağlantı gönderdik. Bağlantıyı açınca buraya döneceksiniz.',
    haveAccount: 'Hesabınız var mı?', noAccount: 'Hesabınız yok mu?', checking: 'Oturum kontrol ediliyor…',
    errBadLogin: 'E-posta veya şifre hatalı.', errExists: 'Bu e-posta ile zaten bir hesap var.', errShort: 'Şifre en az 10 karakter olmalı.',
    errVerify: 'Önce e-postanızı doğrulayın. Doğrulama bağlantısını yeniden gönderdik.', errNetwork: 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.', errGeneric: 'Bir şeyler ters gitti. Lütfen tekrar deneyin.',
    tabHousehold: 'Hane', tabBag: 'Çanta', tabStock: 'Stok', tabPlan: 'Aile planı',
    householdTitle: 'Haneniz', householdHelp: 'Çanta listesi bu sayılara göre hesaplanır.',
    adults: 'Yetişkin', children: 'Çocuk', babies: 'Bebek (0-2 yaş)', elderly: 'Yaşlı (65+)', pets: 'Evcil hayvan', on_medication: 'Düzenli ilaç kullanan', disabled: 'Engelli birey',
    save: 'Kaydet', saved: 'Kaydedildi', saving: 'Kaydediliyor…', cancel: 'Vazgeç', delete: 'Sil', edit: 'Düzenle', add: 'Ekle',
    remindersTitle: 'E-posta hatırlatmaları', remindersHelp: 'Son kullanma tarihi olan ürünler için 30 gün, 7 gün önce ve son gün size e-posta gönderiyoruz. Hesap e-postanıza gider.',
    remindersOn: 'Hatırlatmalar açık', recentReminders: 'Son gönderilen hatırlatmalar',
    bagTitle: 'Deprem çantası listesi', bagHelp: 'AFAD’ın önerdiği içerik, hanenize göre. İlk 72 saat için.',
    sourceAfad: 'AFAD listesinde', sourceNeeds: 'AFAD’ın saydığı gruplar için öneri',
    need: 'Gerekli', have: 'Elinizde', ok: 'Tamam', partial: 'Eksik', missing: 'Yok', expired: 'Süresi geçti', expiring: 'Süresi yaklaşıyor',
    markHave: 'Elimde var', amazon: 'Amazon.com.tr’de ara', amazonNote: 'Kolaylık için düz arama bağlantısıdır; reklam ya da ortaklık bağlantısı değildir.',
    coverageTitle: 'Çantanız kaç saat yeter?', coverageHelp: 'AFAD ilk 72 saati hedefliyor. Hesap: su kişi başı günde 4 L, gıda kişi başı günde 1 kişi-gün. Süresi geçenler sayılmaz.', coverageWater: 'Su', coverageFood: 'Gıda', hoursShort: 'saat', coverageSummary: 'Su ve gıdanız {h} saat yetiyor (hedef 72).', coverageDone: 'Su ve gıdanız ilk 72 saati karşılıyor.',
    upcomingTitle: 'Sıradaki hatırlatma e-postaları', upcomingNone: 'Yakında gidecek bir hatırlatma yok. Son kullanma tarihi girdiğiniz ürünler burada görünür.', upcomingOff: 'E-posta hatırlatmaları kapalı. Hane sekmesinden açabilirsiniz.', nextCheck: 'bir sonraki 09:00 kontrolünde', thr30: '30 gün kala', thr7: '7 gün kala', thr0: 'son gün',
    guestTitle: 'Hesap açmadan deneyin', guestHelp: 'Hanenizi girin, AFAD rehberine göre çanta listeniz hemen çıksın. Elinizdekileri kaydetmek ve hatırlatma almak için hesap açın.', guestItems: 'çanta kalemi', guestWater: 'litre su', guestFood: 'kişi-gün gıda', guestCta: 'Listeyi kaydetmek için hesap açın', demoPlan: 'Örnek bir aile planını görün →', showAll: 'Tüm listeyi göster', showLess: 'Daha az göster', tryNow: 'Hesap açmadan deneyin ↓',
    deleteNote: 'Giriş hesabınız silinmez; yalnızca hane verileriniz silinir.', deleteFailed: 'Silme tamamlanamadı. Lütfen tekrar deneyin.',
    notFoundTitle: 'Sayfa bulunamadı', notFoundBody: 'Aradığınız sayfa yok ya da taşınmış.', backHome: 'Ana sayfaya dön',
    progress: 'hazır', of: '/',
    stockTitle: 'Elinizdekiler', stockHelp: 'Miktar ve son kullanma tarihlerini girin. Su, gıda, ilaç ve piller için hatırlatma gönderiyoruz.',
    itemName: 'Ürün', category: 'Kategori', quantity: 'Miktar', unit: 'Birim', expires: 'Son kullanma', noExpiry: 'Yok', linkedTo: 'Listedeki karşılığı', none: '— Yok —',
    days: 'gün', daysLeft: 'gün kaldı', daysAgo: 'gün önce doldu', today: 'bugün doluyor', emptyStock: 'Henüz ürün eklemediniz. Çanta listesinden “Elimde var” diyerek başlayabilirsiniz.',
    cat_water: 'Su', cat_food: 'Gıda', cat_medicine: 'İlaç / ilk yardım', cat_battery: 'Pil', cat_hygiene: 'Hijyen', cat_document: 'Belge', cat_tool: 'Araç', cat_other: 'Diğer',
    planTitle: 'Aile afet planı', planHelp: 'Deprem anında herkes nereye gideceğini ve kimi arayacağını bilsin.',
    householdName: 'Hane adı', meetingNear: '1. Buluşma noktası (evin hemen yakını)', meetingArea: '2. Toplanma alanı (AFAD)', meetingFar: '3. Mahalle dışında buluşma yeri',
    findArea: 'Size en yakın toplanma alanını e-Devlet’te sorgulayın',
    contacts: 'Acil durum kişileri', contactName: 'Ad', contactPhone: 'Telefon', contactRelation: 'Yakınlık', outOfTown: 'Şehir dışı irtibat kişisi',
    outOfTownHelp: 'Deprem sonrası şehir içi hatlar yoğun olur; herkesin haber vereceği şehir dışından bir kişi belirleyin.',
    members: 'Hane üyeleri', memberName: 'Ad', meds: 'İlaçlar', allergies: 'Alerjiler', blood: 'Kan grubu', memberNotes: 'Notlar',
    notes: 'Diğer notlar', addContact: 'Kişi ekle', addMember: 'Üye ekle', remove: 'Kaldır',
    shareTitle: 'Paylaş', shareHelp: 'Bu bağlantıyı açan herkes planı salt okunur görür. İstediğiniz zaman kapatabilirsiniz.',
    shareOn: 'Paylaşım bağlantısı açık', copy: 'Kopyala', copied: 'Kopyalandı', newLink: 'Yeni bağlantı oluştur',
    offlineReady: 'Bu sayfa çevrimdışı da açılır.', offlineNow: 'Çevrimdışısınız: son kaydedilen veriler gösteriliyor.',
    sharedPlan: 'Aile afet planı (salt okunur)', sharedMissing: 'Bu plan bulunamadı ya da paylaşımı kapatıldı.', lastUpdated: 'Son güncelleme',
    sources: 'Kaynaklar', privacy: 'Verileriniz yalnızca size aittir; paylaşım bağlantısını açmadığınız sürece kimse göremez.',
    deleteData: 'Tüm verilerimi sil', deleteConfirm: 'Hane, stok ve plan verileriniz kalıcı olarak silinecek. Emin misiniz?', deleted: 'Verileriniz silindi.',
    language: 'English', install: 'Ana ekrana ekle',
  },
  en: {
    appName: 'QuakeReady',
    tagline: 'An earthquake go-bag sized to your household, expiry reminders, and a family plan that works offline.',
    heroTitle: 'Is your earthquake bag really ready?',
    heroBody: 'Tell us who lives in your home and we build a go-bag checklist from AFAD’s guidance. Log what you already have with expiry dates and we email you before it goes off. Share your family plan by link; it opens even without internet.',
    feat1: 'A checklist sized to your home',
    feat1b: 'Including babies, older people, regular medication and pets.',
    feat2: 'Expiry reminders',
    feat2b: 'Email 30 and 7 days before water, food, medicine and batteries expire.',
    feat3: 'An offline family plan',
    feat3b: 'Meeting points, emergency contacts, medication and allergy notes; read-only sharing.',
    signIn: 'Sign in', signUp: 'Create account', signOut: 'Sign out', email: 'Email', password: 'Password', name: 'Your name',
    forgot: 'Forgot password', sendReset: 'Send reset link', resetSent: 'If that address has an account, we sent a reset link.',
    newPassword: 'New password', setPassword: 'Save password', passwordSaved: 'Password updated. You can sign in now.',
    checkEmail: 'We sent a link to your email to verify your account. Opening it brings you back here.',
    haveAccount: 'Have an account?', noAccount: 'No account yet?', checking: 'Checking sign-in…',
    errBadLogin: 'Wrong email or password.', errExists: 'An account with this email already exists.', errShort: 'The password needs at least 10 characters.',
    errVerify: 'Please verify your email first. We sent the link again.', errNetwork: 'Can’t reach the server. Check your connection.', errGeneric: 'Something went wrong. Please try again.',
    tabHousehold: 'Household', tabBag: 'Go-bag', tabStock: 'Supplies', tabPlan: 'Family plan',
    householdTitle: 'Your household', householdHelp: 'The go-bag checklist is sized from these numbers.',
    adults: 'Adults', children: 'Children', babies: 'Babies (0-2)', elderly: 'Older people (65+)', pets: 'Pets', on_medication: 'On regular medication', disabled: 'Disabled members',
    save: 'Save', saved: 'Saved', saving: 'Saving…', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add',
    remindersTitle: 'Email reminders', remindersHelp: 'For items with an expiry date we email you 30 days and 7 days before, and on the day. Emails go to your account address.',
    remindersOn: 'Reminders on', recentReminders: 'Recent reminders',
    bagTitle: 'Go-bag checklist', bagHelp: 'AFAD’s recommended contents, sized to your household. For the first 72 hours.',
    sourceAfad: 'On AFAD’s list', sourceNeeds: 'Suggestion for a group AFAD names',
    need: 'Need', have: 'Have', ok: 'Done', partial: 'Short', missing: 'Missing', expired: 'Expired', expiring: 'Expiring soon',
    markHave: 'I have this', amazon: 'Search Amazon.com.tr', amazonNote: 'A plain search link for convenience: not an ad, no affiliate tag. Amazon.com.tr ships within Türkiye.',
    coverageTitle: 'How long does your bag last?', coverageHelp: 'AFAD aims for the first 72 hours. Basis: water 4 L per person per day, food 1 person-day per person per day. Expired items don\u2019t count.', coverageWater: 'Water', coverageFood: 'Food', hoursShort: 'hours', coverageSummary: 'Your water and food last {h} hours (goal: 72).', coverageDone: 'Your water and food cover the first 72 hours.',
    upcomingTitle: 'Upcoming reminder emails', upcomingNone: 'No reminders coming up. Items with an expiry date show here.', upcomingOff: 'Email reminders are off. Turn them on in the Household tab.', nextCheck: 'at the next 09:00 check', thr30: '30 days before', thr7: '7 days before', thr0: 'on the day',
    guestTitle: 'Try it without an account', guestHelp: 'Enter your household and see your go-bag checklist from AFAD\u2019s guidance right away. Create an account to record what you have and get reminders.', guestItems: 'checklist items', guestWater: 'litres of water', guestFood: 'person-days of food', guestCta: 'Create an account to save it', demoPlan: 'See a sample family plan →', showAll: 'Show the whole list', showLess: 'Show less', tryNow: 'Try it without an account ↓',
    deleteNote: 'Your sign-in account stays; only your household data is removed.', deleteFailed: 'Deleting did not finish. Please try again.',
    notFoundTitle: 'Page not found', notFoundBody: 'This page does not exist or has moved.', backHome: 'Back to the home page',
    progress: 'ready', of: '/',
    stockTitle: 'What you have', stockHelp: 'Enter amounts and expiry dates. We send reminders for water, food, medicine and batteries.',
    itemName: 'Item', category: 'Category', quantity: 'Amount', unit: 'Unit', expires: 'Expires', noExpiry: 'None', linkedTo: 'Checklist item', none: '— None —',
    days: 'days', daysLeft: 'days left', daysAgo: 'days ago', today: 'expires today', emptyStock: 'Nothing here yet. Start from the go-bag checklist with “I have this”.',
    cat_water: 'Water', cat_food: 'Food', cat_medicine: 'Medicine / first aid', cat_battery: 'Batteries', cat_hygiene: 'Hygiene', cat_document: 'Document', cat_tool: 'Tool', cat_other: 'Other',
    planTitle: 'Family disaster plan', planHelp: 'So everyone knows where to go and whom to call when the shaking stops.',
    householdName: 'Household name', meetingNear: '1. Meeting point (right outside home)', meetingArea: '2. Assembly area (AFAD)', meetingFar: '3. Meeting place outside the neighbourhood',
    findArea: 'Look up your nearest official assembly area on e-Devlet',
    contacts: 'Emergency contacts', contactName: 'Name', contactPhone: 'Phone', contactRelation: 'Relation', outOfTown: 'Out-of-town contact',
    outOfTownHelp: 'Local lines jam after a quake; pick one person outside the city whom everyone reports to.',
    members: 'Household members', memberName: 'Name', meds: 'Medication', allergies: 'Allergies', blood: 'Blood type', memberNotes: 'Notes',
    notes: 'Other notes', addContact: 'Add contact', addMember: 'Add member', remove: 'Remove',
    shareTitle: 'Share', shareHelp: 'Anyone with this link sees the plan read-only. You can turn it off at any time.',
    shareOn: 'Share link on', copy: 'Copy', copied: 'Copied', newLink: 'New link',
    offlineReady: 'This page also opens offline.', offlineNow: 'You are offline: showing the last saved data.',
    sharedPlan: 'Family disaster plan (read-only)', sharedMissing: 'This plan was not found, or sharing was turned off.', lastUpdated: 'Last updated',
    sources: 'Sources', privacy: 'Your data is yours alone; nobody sees it unless you turn on the share link.',
    deleteData: 'Delete all my data', deleteConfirm: 'Your household, supplies and plan will be deleted for good. Are you sure?', deleted: 'Your data was deleted.',
    language: 'Türkçe', install: 'Add to home screen',
  },
} as const;

export type Key = keyof typeof dict.tr;

const Ctx = createContext<{ locale: Locale; setLocale: (l: Locale) => void; t: (k: Key) => string }>({
  locale: 'tr',
  setLocale: () => {},
  t: (k) => dict.tr[k],
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('tr');
  useEffect(() => {
    const saved = localStorage.getItem('qr.locale');
    const initial: Locale = saved === 'en' || saved === 'tr' ? saved : navigator.language.toLowerCase().startsWith('tr') ? 'tr' : 'en';
    // Reading localStorage needs the browser, so the first render is Turkish and this corrects it.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLocaleState(initial);
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);
  const setLocale = (l: Locale) => {
    localStorage.setItem('qr.locale', l);
    setLocaleState(l);
  };
  return <Ctx.Provider value={{ locale, setLocale, t: (k) => dict[locale][k] }}>{children}</Ctx.Provider>;
}

export const useI18n = () => useContext(Ctx);
export const tFor = (locale: Locale, k: Key) => dict[locale][k];
