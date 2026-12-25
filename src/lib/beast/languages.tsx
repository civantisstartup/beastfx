// Beast FX: the eleven languages of the site, the screen that asks for one, and the formats of each.
// The words live in languages.json, keyed by the exact English sentence. English is the text in the code itself.
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export const LANGS = [
  { code: "en", name: "English", ask: "Choose your language.", on: "Sound: on", off: "Sound: off" },
  { code: "fr", name: "Français", ask: "Choisissez votre langue.", on: "Son : activé", off: "Son : coupé" },
  { code: "es", name: "Español", ask: "Elige tu idioma.", on: "Sonido: sí", off: "Sonido: no" },
  { code: "de", name: "Deutsch", ask: "Wähle deine Sprache.", on: "Ton: an", off: "Ton: aus" },
  { code: "pt", name: "Português", ask: "Escolha seu idioma.", on: "Som: ligado", off: "Som: desligado" },
  { code: "it", name: "Italiano", ask: "Scegli la tua lingua.", on: "Audio: attivo", off: "Audio: spento" },
  { code: "ru", name: "Русский", ask: "Выберите язык.", on: "Звук: вкл.", off: "Звук: выкл." },
  { code: "zh", name: "中文", ask: "选择你的语言。", on: "声音：开", off: "声音：关" },
  { code: "ja", name: "日本語", ask: "言語を選んでください。", on: "サウンド：オン", off: "サウンド：オフ" },
  { code: "ko", name: "한국어", ask: "언어를 선택하세요.", on: "사운드: 켜짐", off: "사운드: 꺼짐" },
  { code: "tr", name: "Türkçe", ask: "Dilinizi seçin.", on: "Ses: açık", off: "Ses: kapalı" },
] as const;
export type Lang = (typeof LANGS)[number]["code"];
export type Dictionary = Record<string, string>;
export type Vars = Record<string, string | number>;
const CODES = LANGS.map((l) => l.code) as Lang[], MEMORY = "beast.lang";
export const isLang = (s: unknown): s is Lang => CODES.includes(s as Lang);
/** For <html lang> and hreflang. */
export const htmlLang = (lang: Lang) => (lang === "zh" ? "zh-Hans" : lang === "pt" ? "pt-BR" : lang);

/* ---- addresses: English at /my-ai-gold, French at /fr/my-ai-gold ---- */

export function splitLang(pathname: string): { lang: Lang; path: string } {
  const first = pathname.split("/")[1] ?? "";
  return isLang(first) ? { lang: first, path: pathname.slice(first.length + 1) || "/" } : { lang: "en", path: pathname };
}
export const withLang = (lang: Lang, path: string) => (lang === "en" ? path : path === "/" ? `/${lang}` : `/${lang}${path}`);

/** For createRouter({ rewrite }): the routes and the links never see the language, only the address bar does. One per router, so visitors never share it. */
export function languageRewrite() {
  let lang: Lang | null = null;
  return {
    get: () => lang ?? "en",
    set: (next: Lang) => { lang = next; },
    rewrite: {
      input: ({ url }: { url: URL }) => { const s = splitLang(url.pathname); lang ??= s.lang; url.pathname = s.path; return url; },
      output: ({ url }: { url: URL }) => { url.pathname = withLang(lang ?? "en", splitLang(url.pathname).path); return url; },
    },
  };
}

type LanguageBox = Pick<ReturnType<typeof languageRewrite>, "get" | "set" | "rewrite">;
type RouterLike = { options: any; update: (options: any) => void; invalidate: () => Promise<unknown>; history: { location: { pathname: string; search: string; hash: string }; replace: (href: string) => void } }; // eslint-disable-line @typescript-eslint/no-explicit-any
/** The chosen language wins: going back to an address in another language corrects the address, not the page. Give it to router.history.subscribe. */
export function keepAddress(router: RouterLike, box: LanguageBox) {
  const { pathname, search, hash } = router.history.location, { lang, path } = splitLang(pathname); if (lang !== box.get()) router.history.replace(withLang(box.get(), path) + search + hash);
}
/** Changes the language of a running page, without reloading it: the words, every link, the address bar. */
export async function changeLanguage(router: RouterLike, box: LanguageBox, next: Lang) {
  const { defaultViewTransition } = router.options; box.set(next);                                                  // a new rewrite object: every link takes its new address
  router.update({ ...router.options, rewrite: { ...box.rewrite }, defaultViewTransition: false });                   // the same page in other words: no page transition
  await router.invalidate(); keepAddress(router, box); setTimeout(() => router.update({ ...router.options, defaultViewTransition }), 700);
}

/** In the head of every page: which language is this address, and where are the others. */
export const languageLinks = (origin: string, path: string, lang: Lang) => [
  { rel: "canonical", href: origin + withLang(lang, path) },
  ...LANGS.map((l) => ({ rel: "alternate", hrefLang: htmlLang(l.code) as string, href: origin + withLang(l.code, path) })),
  { rel: "alternate", hrefLang: "x-default", href: origin + path },
];

/** Inline script for the head, before anything is painted: a known visitor goes straight to his language, a new one gets the language screen. */
export const LANGUAGE_BOOT = `(function(h,l){try{var c=${JSON.stringify(CODES.filter((c) => c !== "en"))},m=localStorage,k=m.getItem("${MEMORY}"),p=l.pathname;if(c.indexOf(p.split("/")[1])>=0){k||m.setItem("${MEMORY}",p.split("/")[1])}else if(c.indexOf(k)>=0){l.replace("/"+k+(p==="/"?"":p)+l.search+l.hash)}else if(!k&&!/bot|crawl|spider|slurp|lighthouse|preview/i.test(navigator.userAgent)){h.dataset.gate="on"}}catch(e){}})(document.documentElement,location)`;

/* ---- words and formats ---- */

const plain = (s: string) => s.replace(/'/g, "’").replace(/\s+/g, " ").trim();
export type T = (english: string, vars?: Vars) => string;
export function translator(lang: Lang, words: Dictionary | null): T {
  return (english, vars) => {
    let s = words ? words[plain(english)] : english;
    if (s === undefined) { s = english; if (typeof window !== "undefined") console.warn(`[languages] ${lang}, missing: ${english}`); }
    return vars ? s.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all)) : s;
  };
}

const NB = "\u00a0", COMMA = ["fr", "es", "de", "pt", "it", "ru", "tr"], M = (s: string) => s.split(" ");
const MONTHS: Partial<Record<Lang, string[]>> = {
  en: M("January February March April May June July August September October November December"), fr: M("janvier février mars avril mai juin juillet août septembre octobre novembre décembre"),
  es: M("enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre"), de: M("Januar Februar März April Mai Juni Juli August September Oktober November Dezember"),
  pt: M("janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro"), it: M("gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre"),
  ru: M("январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь"), tr: M("Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık"),
};
const SHORT: Partial<Record<Lang, string[]>> = {
  fr: M("janv. févr. mars avr. mai juin juil. août sept. oct. nov. déc."), de: M("Jan. Feb. März Apr. Mai Juni Juli Aug. Sept. Okt. Nov. Dez."), ru: M("янв. февр. март апр. май июнь июль авг. сент. окт. нояб. дек."),
};
const RU_DAY = M("января февраля марта апреля мая июня июля августа сентября октября ноября декабря");
/** Own tables, not Intl: the server and every browser must write exactly the same thing. */
export function formats(lang: Lang) {
  const comma = COMMA.includes(lang), group = lang === "fr" || lang === "ru" ? NB : comma ? "." : ",", names = MONTHS[lang];
  const number = (n: number, digits = 0) => { const [a, b] = Math.abs(n).toFixed(digits).split("."); return (n < 0 ? "−" : "") + a!.replace(/\B(?=(\d{3})+$)/g, group) + (b ? (comma ? "," : ".") + b : ""); };
  return {
    /** 1809 → 1,809 / 1 809 / 1.809 */
    number,
    /** percent(173.93, 2, true) → +173.93% / +173,93 % / +%173,93 */
    percent: (n: number, digits = 0, sign = false) => { const s = n < 0 ? "−" : sign && n > 0 ? "+" : "", v = number(Math.abs(n), digits); return s + (lang === "tr" ? `%${v}` : ["fr", "es", "de", "ru"].includes(lang) ? `${v}${NB}%` : `${v}%`); },
    /** money(1000) → $1,000 / 1 000 $ / US$ 1.000 */
    money: (n: number, digits = 0) => { const v = number(n, digits); return lang === "pt" ? `US$${NB}${v}` : comma ? `${v}${NB}$` : `$${v}`; },
    /** month(2026, 6) → June 2026 / juin 2026 / 2026年6月. Months count from 1. */
    month: (y: number, m: number) => (names ? `${names[m - 1]}${lang === "es" || lang === "pt" ? " de" : ""} ${y}` : lang === "ko" ? `${y}년 ${m}월` : `${y}年${m}月`),
    /** monthShort(6) → Jun / juin / 6月 */
    monthShort: (m: number) => SHORT[lang]?.[m - 1] ?? (names ? names[m - 1]!.slice(0, 3) : lang === "ko" ? `${m}월` : `${m}月`),
    /** Quotation marks: “…”, « … », „…“, 「…」 */
    quote: (s: string) => { const [a, b] = lang === "fr" ? [`«${NB}`, `${NB}»`] : lang === "es" || lang === "it" || lang === "ru" ? ["«", "»"] : lang === "de" ? ["„", "“"] : lang === "ja" ? ["「", "」"] : ["“", "”"]; return a + s + b; },
    /** date(2026, 12, 23) → 23 December 2026 / 23. Dezember 2026 / 2026年12月23日 */
    date: (y: number, m: number, d: number) => (lang === "ru" ? `${d}${NB}${RU_DAY[m - 1]} ${y}${NB}года` : lang === "ko" ? `${y}년 ${m}월 ${d}일` : !names ? `${y}年${m}月${d}日` : `${d}${lang === "de" ? "." : ""}${NB}${lang === "es" || lang === "pt" ? "de " : ""}${names[m - 1]} ${lang === "es" || lang === "pt" ? "de " : ""}${y}`),
  };
}

/* ---- the provider, and what every component uses ---- */

type Language = { lang: Lang; t: T; f: ReturnType<typeof formats>; choose: (lang: Lang) => Promise<unknown> | void };
const Ctx = createContext<Language>({ lang: "en", t: translator("en", null), f: formats("en"), choose: () => {} });
export function LanguageProvider({ lang, words, choose, children }: { lang: Lang; words: Dictionary | null; choose: Language["choose"]; children: ReactNode }) {
  const value = useMemo(() => ({ lang, t: translator(lang, words), f: formats(lang), choose }), [lang, words, choose]);
  useEffect(() => {                                                          // while developing only: names in the console every sentence left in English
    if (!words || !(import.meta as ImportMeta & { env?: { DEV?: boolean } }).env?.DEV) return; const told = new Set<string>();
    const look = () => {
      const left: string[] = [], walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const s = plain(n.nodeValue ?? ""), to = words[s]; if (to && to !== s && !told.has(s) && !n.parentElement?.closest("script, style, .gate")) { told.add(s); left.push(s); } }
      if (left.length) console.warn(`[languages] ${lang}, still in English on ${location.pathname}:`, left);
    };
    const id = setInterval(look, 3000); return () => clearInterval(id);
  }, [lang, words]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
/** const { t, f, lang } = useLanguage(); */
export const useLanguage = () => useContext(Ctx);

/* ---- the language screen ---- */

/** Shows the language screen again, from the header or the menu. */
export const askLanguage = () => { document.documentElement.dataset.gate = "again"; window.dispatchEvent(new Event("beast:ask")); };

type EyeState = { open: number; pupil: number };
type GateProps = {
  /** The state object of the eye given as children: this screen moves its lids and its pupil. */
  state: EyeState;
  /** The site's own eye, full screen, live. */
  children: ReactNode;
  sound: { on: boolean; set: (on: boolean) => void };
  /** No movement: the eye stays closed and the screen fades. */
  calm?: boolean;
  /** For the sound: a language under the pointer, the eye closing, the eye opening. */
  onMoment?: (m: "peek" | "close" | "open") => void;
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms)), soft = (t: number) => 1 - (1 - t) ** 3, both = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2);

/**
 * A new visitor meets a closed eye and eleven names. Under the pointer, a language makes the eye open a crack; the click opens it.
 * The click fires "beast:enter" on window. A page that has its own opening calls preventDefault() on it, and plays it: this screen then only fades.
 */
export function LanguageGate(props: GateProps) {
  const { state, children, calm = false } = props, { lang, choose } = useLanguage(), [phase, setPhase] = useState<"boot" | "ask" | "leave" | "gone">("boot"), [at, setAt] = useState<Lang>("en"), [loud, setLoud] = useState(true);
  const box = useRef<HTMLDivElement>(null), tween = useRef(0), turn = useRef(0), now = useRef({ ...props, lang, choose }), back = useRef<HTMLElement | null>(null), look = LANGS.find((l) => l.code === at)!, root = () => document.documentElement;
  now.current = { ...props, lang, choose };
  const move = (to: Partial<EyeState>, ms: number, curve = soft) => {
    cancelAnimationFrame(tween.current); if (calm) return; const from = { ...state }, t0 = performance.now();
    const step = (t: number) => { const k = curve(Math.min(Math.max(t - t0, 0) / ms, 1)); for (const key of ["open", "pupil"] as const) { const v = to[key]; if (v !== undefined) state[key] = from[key] + (v - from[key]) * k; } if (t - t0 < ms) tween.current = requestAnimationFrame(step); };
    tween.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const show = () => {
      const again = root().dataset.gate === "again", own = navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find(isLang); back.current = document.activeElement as HTMLElement | null;
      setAt(again ? now.current.lang : own ?? "en"); setLoud(again ? now.current.sound.on : true); setPhase("ask");
      state.open = again && !calm ? 0.8 : 0; state.pupil = again && !calm ? 0.12 : 0.6; if (again) { now.current.onMoment?.("close"); const mine = ++turn.current; void wait(220).then(() => mine === turn.current && move({ open: 0, pupil: 0.6 }, 620, both)); }
    };
    if (root().dataset.gate === "on") show(); else setPhase("gone");
    window.addEventListener("beast:ask", show); return () => { window.removeEventListener("beast:ask", show); cancelAnimationFrame(tween.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (phase === "ask") box.current?.focus({ preventScroll: true }); }, [phase]);

  const peek = (code: Lang) => { if (phase !== "ask") return; turn.current++; if (code !== at) { setAt(code); props.onMoment?.("peek"); } move({ open: 0.15, pupil: 0.34 }, 460); };
  const pick = async (code: Lang) => {
    if (phase !== "ask") return; turn.current++; setAt(code); setPhase("leave"); try { localStorage.setItem(MEMORY, code); } catch { /* private window */ }
    props.sound.set(loud); move({ open: 0.06, pupil: 0.6 }, 260);              // still inside the click: this is when a browser lets the sound start
    await Promise.all([code === lang ? null : choose(code), wait(calm ? 0 : 300)]); await wait(60);         // the page is now in the new language
    const taken = !window.dispatchEvent(new CustomEvent("beast:enter", { cancelable: true, detail: { lang: code, sound: loud } }));
    if (taken) await wait(calm ? 0 : 520); else { props.onMoment?.("open"); move({ open: 0.95, pupil: 0.1 }, 1100, both); await wait(calm ? 0 : 780); }
    root().dataset.gate = "leave"; await wait(calm ? 260 : 460); delete root().dataset.gate; setPhase("gone"); back.current?.focus?.({ preventScroll: true });
  };
  const keys = (e: React.KeyboardEvent) => {
    const all = [...(box.current?.querySelectorAll<HTMLElement>("a, button") ?? [])], here = document.activeElement as HTMLElement, i = all.indexOf(here), names = all.filter((n) => n.tagName === "A"), j = names.indexOf(here), step = e.shiftKey ? -1 : 1;
    if (e.key === "Escape" || (e.key === "Enter" && i < 0)) { e.preventDefault(); void pick(e.key === "Escape" && root().dataset.gate === "again" ? lang : at); }
    else if (e.key === "Tab") { e.preventDefault(); (i < 0 ? names.find((n) => n.lang === at) : all[(i + step + all.length) % all.length])?.focus(); }
    else if (/^Arrow/.test(e.key)) { e.preventDefault(); const d = /Right|Down/.test(e.key) ? 1 : -1, from = j < 0 ? names.findIndex((n) => n.lang === at) : j; names[(from + d + names.length) % names.length]?.focus(); }
  };
  if (phase === "gone") return null;
  return (
    <div ref={box} className="gate" data-phase={phase} role="dialog" aria-modal="true" aria-labelledby="gate-ask" tabIndex={-1} data-lenis-prevent="" onKeyDown={keys}>
      <div className="gate-eye" aria-hidden="true">{phase === "boot" ? null : children}</div>
      <div className="gate-words">
        <p id="gate-ask" className="gate-ask" lang={at} aria-live="polite"><span key={at}>{look.ask}</span></p>
        <nav className="gate-list" aria-labelledby="gate-ask" onPointerLeave={() => phase === "ask" && move({ open: 0, pupil: 0.6 }, 900)}>
          {LANGS.map((l) => (
            <a key={l.code} href={withLang(l.code, "/")} lang={l.code} hrefLang={l.code} data-on={l.code === at || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && peek(l.code)} onFocus={() => peek(l.code)}
              onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); void pick(l.code); }}>{l.name}</a>
          ))}
        </nav>
        <button type="button" className="gate-sound" lang={at} aria-pressed={loud} onClick={() => setLoud((v) => !v)}><i aria-hidden="true" />{loud ? look.on : look.off}</button>
      </div>
    </div>
  );
}

/** The button that brings the language screen back: "FR" in the header, "Language  Français" in the menu. */
export function LanguageButton({ className, full = false, onClick }: { className?: string; full?: boolean; onClick?: () => void }) {
  const { lang, t } = useLanguage(), name = LANGS.find((l) => l.code === lang)!.name;
  return <button type="button" className={className} aria-label={`${t("Language")}: ${name}`} onClick={() => { onClick?.(); askLanguage(); }}>{full ? <>{t("Language")} <span>{name}</span></> : lang.toUpperCase()}</button>;
}
