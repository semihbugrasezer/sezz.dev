// Languages: English at the site root (keeps every existing URL), Turkish under /tr/, German under /de/.
// Navigation pages are translated. Long-form content (case studies, research entries, articles) stays in
// English and is marked as such in the other languages.

export const LOCALES = ['en', 'tr', 'de'] as const;
export type Lang = (typeof LOCALES)[number];
export const OTHER_LOCALES = ['tr', 'de'] as const;

export const LANG_META: Record<Lang, { name: string; short: string; bcp47: string; og: string }> = {
  en: { name: 'English', short: 'EN', bcp47: 'en', og: 'en_US' },
  tr: { name: 'Türkçe', short: 'TR', bcp47: 'tr', og: 'tr_TR' },
  de: { name: 'Deutsch', short: 'DE', bcp47: 'de', og: 'de_DE' },
};

/** Paths (without language prefix) that exist in every language. */
export const TRANSLATED_PAGES = ['/', '/ai-engineering/', '/projects/', '/research/', '/writing/', '/about/', '/now/', '/contact/', '/search/', '/open-source/'] as const;

export function getLang(url: URL): Lang {
  const seg = url.pathname.split('/')[1];
  return (OTHER_LOCALES as readonly string[]).includes(seg) ? (seg as Lang) : 'en';
}

/** Remove a /tr or /de prefix: "/tr/about/" → "/about/". */
export function stripLang(pathname: string): string {
  const m = pathname.match(/^\/(tr|de)(\/.*)?$/);
  return m ? m[2] || '/' : pathname;
}

/** Prefix a site path for a language. External URLs, anchors and files are returned unchanged. */
export function localize(path: string, lang: Lang): string {
  if (lang === 'en' || !path.startsWith('/') || path.startsWith('//')) return path;
  const [base, hash = ''] = path.split('#');
  if (!(TRANSLATED_PAGES as readonly string[]).includes(base)) return path; // English-only page
  return `/${lang}${base}${hash ? `#${hash}` : ''}`;
}

export const isTranslated = (pathname: string) => (TRANSLATED_PAGES as readonly string[]).includes(stripLang(pathname));

/** Where the language switcher should go from an English-only page: its section index. */
export function sectionIndex(pathname: string): string {
  const p = stripLang(pathname);
  if (isTranslated(p)) return p;
  if (p.startsWith('/projects/')) return '/projects/';
  if (p.startsWith('/research/')) return '/research/';
  return '/writing/';
}

const DATE_LOCALE: Record<Lang, string> = { en: 'en-GB', tr: 'tr-TR', de: 'de-DE' };
const fmts = Object.fromEntries(
  LOCALES.map((l) => [l, new Intl.DateTimeFormat(DATE_LOCALE[l], { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })]),
) as Record<Lang, Intl.DateTimeFormat>;
export const formatDate = (d: Date, lang: Lang = 'en') => fmts[lang].format(d);

export const ui = {
  en: {
    role: 'Software Engineer · Agentic AI & LLM Systems',
    // For uppercase eyebrows: English terms keep English casing (Turkish would render “AGENTİC”).
    roleHtml: 'Software Engineer · Agentic AI &amp; LLM Systems',
    title: 'Semih Buğra Sezer — Software Engineer | Agentic AI & LLM Systems',
    tagline: 'Agent orchestration, secure developer tools, and reliable infrastructure.',
    description:
      'Personal site of Semih Buğra Sezer, a software engineer in Istanbul. I build software that lets AI agents do real work: Acthelm, SigSieve and Seerxo. Projects, source code and notes.',
    nav: { ai: 'AI Engineering', projects: 'Projects', research: 'Research', writing: 'Writing', about: 'About', now: 'Now' },
    skip: 'Skip to content',
    home: 'home',
    search: 'Search',
    toggleTheme: 'Toggle dark mode',
    language: 'Language',
    englishOnly: 'English only',
    elsewhere: 'Elsewhere',
    contact: 'Contact',
    openSource: 'Open source',
    openToWork: 'Open to AI Engineer roles',
    email: 'Email',
    siteSource: 'Site source',
    caseStudy: 'Case study',
    source: 'Source',
    live: 'Live',
    problem: 'Problem',
    demonstrates: 'Demonstrates',
    technologies: 'Technologies',
    minRead: 'min read',
    learningNote: 'Learning note',
    enBadge: 'EN',
    enBadgeTitle: 'Written in English',
  },
  tr: {
    role: 'Software Engineer · Agentic AI & LLM Sistemleri',
    roleHtml: '<span lang="en">Software Engineer · Agentic AI</span> &amp; LLM Sistemleri',
    title: 'Semih Buğra Sezer — Software Engineer | Agentic AI & LLM Sistemleri',
    tagline: 'Ajan orkestrasyonu, güvenli geliştirici araçları ve güvenilir altyapı.',
    description:
      'İstanbul’da yaşayan yazılım mühendisi Semih Buğra Sezer’in kişisel sitesi. AI ajanlarının gerçek iş yapabildiği yazılımlar geliştiriyorum: Acthelm, SigSieve ve Seerxo. Projeler, kaynak kod ve notlar.',
    nav: { ai: 'AI Mühendisliği', projects: 'Projeler', research: 'Araştırma', writing: 'Yazılar', about: 'Hakkımda', now: 'Şimdi' },
    skip: 'İçeriğe geç',
    home: 'ana sayfa',
    search: 'Ara',
    toggleTheme: 'Karanlık modu değiştir',
    language: 'Dil',
    englishOnly: 'Yalnızca İngilizce',
    elsewhere: 'Bağlantılar',
    contact: 'İletişim',
    openSource: 'Açık kaynak',
    openToWork: 'AI Engineer pozisyonlarına açığım',
    email: 'E-posta',
    siteSource: 'Site kaynak kodu',
    caseStudy: 'Vaka çalışması',
    source: 'Kaynak kod',
    live: 'Canlı',
    problem: 'Problem',
    demonstrates: 'Gösterdiği beceriler',
    technologies: 'Teknolojiler',
    minRead: 'dk okuma',
    learningNote: 'Öğrenme notu',
    enBadge: 'EN',
    enBadgeTitle: 'İngilizce yazılmıştır',
  },
  de: {
    role: 'Software Engineer · Agentic AI & LLM-Systeme',
    roleHtml: 'Software Engineer · Agentic AI &amp; LLM-Systeme',
    title: 'Semih Buğra Sezer — Software Engineer | Agentic AI & LLM-Systeme',
    tagline: 'Agenten-Orchestrierung, sichere Entwickler-Tools und zuverlässige Infrastruktur.',
    description:
      'Persönliche Website von Semih Buğra Sezer, Softwareentwickler in Istanbul. Ich entwickle Software, mit der KI-Agenten echte Arbeit erledigen: Acthelm, SigSieve und Seerxo. Projekte, Quellcode und Notizen.',
    nav: { ai: 'AI Engineering', projects: 'Projekte', research: 'Recherche', writing: 'Artikel', about: 'Über mich', now: 'Aktuell' },
    skip: 'Zum Inhalt springen',
    home: 'Startseite',
    search: 'Suche',
    toggleTheme: 'Dunkelmodus umschalten',
    language: 'Sprache',
    englishOnly: 'Nur auf Englisch',
    elsewhere: 'Profile',
    contact: 'Kontakt',
    openSource: 'Open Source',
    openToWork: 'Offen für Rollen als AI Engineer',
    email: 'E-Mail',
    siteSource: 'Quellcode der Website',
    caseStudy: 'Fallstudie',
    source: 'Quellcode',
    live: 'Live',
    problem: 'Problem',
    demonstrates: 'Belegt',
    technologies: 'Technologien',
    minRead: 'Min. Lesezeit',
    learningNote: 'Lernnotiz',
    enBadge: 'EN',
    enBadgeTitle: 'Auf Englisch verfasst',
  },
} satisfies Record<Lang, Record<string, unknown>>;

export const t = (lang: Lang) => ui[lang];
