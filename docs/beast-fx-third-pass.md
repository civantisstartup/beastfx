# Beast FX, third pass: menu, fall, sounds, languages

The site is excellent. Everything this brief does not name stays exactly as it is. This pass changes four things:

1. A "Menu" button in the header from the first second.
2. A new world inside the eye, behind the five sentences.
3. Sounds for the line of "The man who feeds them." and for "Test it before you trust it."
4. The visitor chooses a language before anything else, among eleven.

## How to work

**Ten files are attached to this message**: this brief and nine others.

| File | Goes to | What it is |
|---|---|---|
| `descent.ts` | `src/lib/beast/` | The new fall: one continuous shot in WebGL2, sentences included |
| `soundscape.ts` | `src/lib/beast/`, replaces the file of the same name | The same instrument with the same calls, plus the new sounds |
| `languages.tsx` | `src/lib/beast/` | The eleven languages, their addresses and formats, the language screen |
| `languages.css` | `src/lib/beast/` | Letters and layout of the languages and of that screen |
| `languages.json` | `src/lib/beast/` | 372 sentences of the site in ten languages, finished |
| `beast-ru.woff2`, `beast-zh.woff2`, `beast-ja.woff2`, `beast-ko.woff2` | `public/fonts/` | Title letters for Russian, Chinese, Japanese, Korean, cut to the letters the site uses |

- The files are finished and tested: strict TypeScript, no dependency, safe to import on the server. **Copy the attachments themselves, byte for byte, without retyping them.** Do not rewrite, shorten, reformat or improve them. If a TypeScript or lint setting complains, silence it for that file, do not change its code. `languages.json` weighs 385 KB: copy it, never print it, never regenerate it. If a `.ts`, `.tsx`, `.css` or `.json` file is missing from this message, stop and ask me for it. If a `.woff2` file is missing, carry on without it (the CSS falls back to the system fonts) and tell me.
- Read this whole file first. Then do **one part per message**, in the order below. After each part, check its "Done when" list on a 1440 × 900 screen and on a 390 × 844 phone, correct what fails, then stop and tell me in French what changed and which part comes next.
- The class names used here (`.header-over`, `.header-slim`, `.herofall`, `.fall-line`, `.beasts`, `.maker`, `.tl`, `.start`, `.steps`) are the ones I see in the published page. Use them to find the right component.
- "`cue`" below is your own helper that plays a sound tied to movement and stays silent in the calm version. "Calm version" means the version for visitors who prefer reduced motion or switched motion off.
- When new code replaces older code, delete the older code. Add the new rules of part 4 to `AGENTS.md`.

---

## Part 1. "Menu", from the first second

Today the menu can only be opened from the slim header, which appears after one screen, and its button says "Robots" although half of its entries are not robots.

- Rename that button "Menu" everywhere.
- Add the same button to the arrival header (`.header-over`), on every page that has this header: right side, first, before the sound button, with the style of `.header-slim-link` in the bone colour.
- One menu, two buttons. Lift its state so that both headers open the same overlay: the lens opens from the button that was pressed, and the focus goes back to that button when it closes.
- Today an open menu makes the slim header slide in. Keep that only when the menu was opened from the slim header: opened from the arrival header, no second header appears, neither behind the menu nor after it.
- On phones the arrival header becomes: logo, "Menu", sound. The "Live accounts" pill leaves it, since it is in the menu. On a computer the pill stays.

**Done when**: on arrival, on both screens, one tap on "Menu" opens the menu from that button; Escape and "Close" bring the focus back to it; the word "Robots" is gone from both headers; at 360 px wide nothing in the header touches or wraps.

---

## Part 2. A new world inside the eye

The five sentences stay. Everything behind them changes: today it is the same blurred row of candles five times. `descent.ts` is one single shot, looking up from the bottom of a city whose towers are candles:

1. *It doesn't get tired.* Night over the city, stars drawn in circles by the hours that pass, days that go by in seconds, windows going out one by one.
2. *It doesn't get greedy.* The windows come loose and fall past the visitor as bars of gold.
3. *It doesn't get scared.* The towers are burning red candles that collapse, in a storm.
4. *It waits.* Everything stops in mid-air, in the dark. Only a heartbeat lights it.
5. *Then it strikes.* Three claws, gold, ember and volt, cut the picture and the sentence, then close into the three narrowed eyes of the next section.

The sentences are drawn inside the scene, so things pass in front of them.

```ts
import { createDescent } from "@/lib/beast/descent";

const d = createDescent(cityCanvas, { lines, style, on, tilt: () => touch.tilt });   // null without WebGL2
d?.set(p);            // progress: -1 to 0 the sky seen through the pupil, 0 to 1 the five sentences
d?.act();             // where the scene really is, -1 to 5, for the sound
d?.setVisible(true);  // it only draws while visible
d?.destroy();
```

### 2.1 The pupil becomes a window

The new scene lies on its own canvas, **just under** the canvas of the eye. During the dive the pupil turns transparent, so the visitor sees the night sky through it, then falls into it. Three edits in the eye, nothing else in it changes. When `dive` is 0 the eye is exactly what it is today, in the menu and everywhere else.

In the WebGL context of the eye: `alpha: true` instead of `false`.

In the scene shader, in `main()`, replace

```glsl
  vec3 world = insideWorld(p, 1. / uRes.y) * smoothstep(.32, .78, uDive);
  col = mix(col, world, max(pm, deep));
```

with

```glsl
  float win = max(pm, deep) * smoothstep(0., .08, uDive);
  col *= 1. - max(pm, deep);
```

and, on its last line, the alpha `1.` with `1. - win`:

```glsl
  outColor = vec4(uEnc > .5 ? sqrt(min(col, 4.) * .25) : col, 1. - win);
```

In the final pass, replace the last line with

```glsl
  float a = textureLod(uScene, uv, 0.).a;
  outColor = vec4(NIGHT * a + (col + grain * smoothstep(0., .02, mx)) * edge, a);
```

Then delete `insideWorld()`, the `uLit` uniform and the `lit` field, which nothing uses any more. Keep `candleRow()`: the reflection on the cornea needs it.

### 2.2 The stage

- Add `<canvas class="fall-city" aria-hidden="true">` in `.herofall-stage`, just before the eye canvas, with the same position and size.
- Keep the five `.fall-line` paragraphs in the page for screen readers and search engines, inside your visually hidden class while the scene runs. The scene copies its font, size, weight and spacing from the first one: that is `style`.
- Create the scene in idle time once the eye has finished opening, and at the latest on the first scroll, so the opening stays perfectly smooth. When the window crosses 768px, destroy it and create it again.

### 2.3 The timeline

Everything before unit 36 keeps its numbers. The pin goes from 5.2 to **7.6 screens** and the timeline from 100 to **146 units**, so one unit is still the same distance of scroll.

```ts
const fall = { p: -1 };
tl.to(fall, { p: 0, duration: 24, ease: "power2.in" }, 11)   // the very move of `dive`
  .to(fall, { p: 1, duration: 110 }, 36)                      // the five sentences
  .set({}, {}, 146);                                          // instead of 100

let inside = false;
const tick = () => {                                          // on gsap.ticker, removed on unmount
  const u = tl.time(), was = inside; inside = onScreen && u >= 10;          // onScreen: .herofall is in the viewport and the tab is visible
  d?.setVisible(inside); d?.set(fall.p);
  eye.setVisible(onScreen && u < 35); eyeCanvas.style.visibility = u >= 35 ? "hidden" : "";
  if (inside) cue((s) => s.descent(d?.act() ?? 5));
  else if (was) cue((s) => { s.descent(5); s.hush(false); });
};
```

`eye.setVisible` stands for the way your eye component pauses: give it one if it has none, it must not draw under the scene.

These leave: the tweens that opened and closed each sentence, the tweens on `lit`, the `.herofall-floor` veil, the separate reading rhythm of the phone, the interval that beat the heart, the old `strike(1)`. Phones and computers now share this timeline.

### 2.4 Its sounds

`on` is called on the exact frame where something happens:

```ts
const on = (m: DescentMoment) => cue((s) => {
  if ("line" in m) { if (m.line < 4) s.lid(true, 0.35); s.hush(m.line === 3); }     // the fourth sentence silences the room
  else if ("beat" in m) s.heartbeat(0);
  else if ("thunder" in m) s.thunder(m.thunder);
  else { s.hush(false); s.claws(); buzz([40, 60, 120]); }                           // the beast attacks: three claws, then a long roar
});
```

`s.descent(act)`, called on every frame, carries the rest: the hum of the city, the gold pouring, the storm, and the low growl of the three narrowed eyes at the end.

### 2.5 Calm version, and no WebGL

If the visitor prefers calm, or if `createDescent` returns `null`, the page shows the static list of the five sentences it shows today.

**Done when**
- Scrolling down, the sky appears in the pupil while the eye is still whole, grows with it, and there is no cut, flash or black frame when the eye leaves the screen.
- The five moments look like five different places. Scrolling back up plays everything in reverse, at any speed.
- On a computer the last image, three thin lights, lands on the three closed eyes of `.beasts`. On a phone it is one gold light.
- With the sound on, the strike is a predator: three high, sharp claws that cut from left to right, then a long, deep roar of about four seconds. Once it has sunk, the three narrowed eyes answer with a low growl. Scrolling back above the strike fades the roar out. Leaving the section leaves no sound behind, except the end of a roar, which dies by itself.
- The scene draws nothing when it is off screen.

---

## Part 3. The line sings

Two lines are drawn by the scroll: the crooked one of the timeline (`.maker .tl`) and the one that opens the four eyes (`.start .steps`). They now have a voice, always quieter than the rest: the line hums while it moves, higher or lower as its tip goes right or left, and stops with the finger. Each date and each step has its own small event.

```ts
import { lineVoice } from "@/lib/beast/soundscape";
const voice = lineVoice(progress, x);        // two functions: how much of the line is drawn, 0 to 1, and where its tip is, -1 left to 1 right
voice.frame(dt, seen);                       // on every tick: seconds since the last one, and whether the line is on screen
voice.stop();                                // on unmount
```

| | Timeline | Steps |
|---|---|---|
| `progress` | the progress that draws `.tl-line` | the value of `--f` |
| `x` | `(tip - 20) / 12`, where `tip` is the x of the last point of the path | on a computer `f * 1.6 - 0.8`, on a phone `-0.3` |
| When an item lights up on the way down | `cue((s) => s.knot(DATES[i], -0.35))` | `cue((s) => { s.lid(true, 0.3, pan); s.knot(STEPS[i], pan); })`, `pan` being the place of its eye across the screen, -1 to 1 |

```ts
const DATES = ["idea", "pulse", "gold", "ember", "volt", "crown"] as const;   // Most Wanted, First live test, My AI Gold, The Invincible, Unstoppable Portfolio, My AI Gold 3.0
const STEPS = ["replay", "play", "live", "time"] as const;                    // the tape that rewinds, play money, a real heart, a clock
```

Play an item's sound only when it lights up while its section is on screen: jumping through the page from the menu must stay silent. Going back up, the line still hums and the items stay quiet. No voice in the calm version.

**Done when**: with headphones, scrolling slowly through both sections, each date and each step answers once, in order; stopping the scroll brings silence within half a second; the sound never covers the reading.

---

## Part 4. Eleven languages, chosen first

English, French, Spanish, German, Portuguese, Italian, Russian, Chinese, Japanese, Korean, Turkish. A new visitor meets a closed eye in the dark and the eleven names. Under the pointer, a language makes the eye open a crack and changes the question into that language. The click opens the eye on the site, in that language, with the sound on unless the visitor switched it off on that screen. The choice is asked once, remembered in the browser, and can be changed from the header and the menu.

Each language has its own address: English stays at `/my-ai-gold`, French is at `/fr/my-ai-gold`. Routes and `<Link>`s do not change: the router rewrites the address bar.

### 4.1 Two small files to create

`src/lib/beast/dictionary.ts`. One language only ever leaves the server.

```ts
import { createServerFn } from "@tanstack/react-start";
import { isLang, type Dictionary } from "./languages";

export const getDictionary = createServerFn({ method: "GET" })
  .validator((code: string) => (isLang(code) ? code : "en"))          // `.inputValidator` in some versions: use the one yours has
  .handler(async ({ data }): Promise<Dictionary | null> => {
    if (data === "en") return null;
    const all = (await import("./languages.json")).default as Record<string, Dictionary>;
    return all[data] ?? null;
  });
```

If server functions cannot be used in this project, serve the same thing from a server route. Never import `languages.json` from code that reaches the browser.

`src/lib/beast/headText.ts`. Title and description of a page, in the language of its address.

```ts
import { translator, type Dictionary, type Lang } from "./languages";

export function headText(matches: readonly { loaderData?: unknown }[], title: string, description: string) {
  const d = matches[0]?.loaderData as { lang: Lang; words: Dictionary | null } | undefined;
  const t = translator(d?.lang ?? "en", d?.words ?? null), a = t(title), b = t(description);
  return { meta: [
    { title: a }, { name: "description", content: b },
    { property: "og:title", content: a }, { property: "og:description", content: b },
    { name: "twitter:title", content: a }, { name: "twitter:description", content: b },
  ] };
}
```

Import `languages.css` next to the other global styles, after them.

### 4.2 The router

In `getRouter()`, keep every option you have and add these. `languageRewrite()` must be called **inside** the function: one per visitor on the server.

```ts
const language = languageRewrite();
return createRouter({ /* everything already there */ rewrite: language.rewrite, context: { queryClient, language } });
```

### 4.3 The root route

Merge this with what `__root.tsx` already has. `SITE` is the public address, `https://beastfx.lovable.app`, in one constant.

```tsx
export const Route = createRootRouteWithContext<{ queryClient: QueryClient; language: ReturnType<typeof languageRewrite> }>()({
  staleTime: Infinity,
  loader: async ({ context }) => { const lang = context.language.get(); return { lang, words: await getDictionary({ data: lang }) }; },
  head: ({ loaderData, matches }) => ({
    meta: [ /* already there */ ],
    links: [ /* already there */ ...languageLinks(SITE, matches.at(-1)!.pathname, loaderData?.lang ?? "en")],
    scripts: [{ children: LANGUAGE_BOOT }],                            // in the head, before anything is painted
  }),
  /* shellComponent, component, notFoundComponent, errorComponent: already there */
});
```

- In the shell: `const lang = Route.useLoaderData({ select: (d) => d?.lang }) ?? "en";` then `<html lang={htmlLang(lang)} suppressHydrationWarning>`.
- In the root component, inside `QueryClientProvider`, wrap everything:

```tsx
const { lang, words } = Route.useLoaderData(), { language } = Route.useRouteContext(), router = useRouter();
useEffect(() => router.history.subscribe(() => keepAddress(router, language)), [router, language]);

<LanguageProvider lang={lang} words={words} choose={(next) => changeLanguage(router, language, next)}>
  <LanguageScreen />
  {/* header, smooth scroll, outlet…: already there */}
</LanguageProvider>
```

- In every other route: `head: ({ matches }) => headText(matches, "its title of today", "its description of today")`, and keep the rest of its head.

### 4.4 The language screen

It is the site's own eye, closed. `eyeState` and `BeastEye` stand for your eye state factory and your eye component, `setSound` for the function behind the sound button, the one that switches it and remembers it.

```tsx
function LanguageScreen() {
  const calm = useCalm(), on = useSoundOn();
  const eye = useMemo(() => eyeState({ open: 0, pupil: 0.6, cy: 0.14, chart: 0, power: 1.25 }), []);
  useEffect(() => { if (window.innerWidth < 768) Object.assign(eye, { cy: 0.3, iris: 1 }); }, [eye]);      // as in the hero
  return (
    <LanguageGate state={eye} calm={calm} sound={{ on, set: setSound }}
      onMoment={(m) => cue((s) => (m === "peek" ? s.tick(0) : s.lid(m === "open", 0.9)))}>
      <BeastEye state={eye} palette="gold" mode={calm ? "still" : "live"} className="block h-full w-full" />
    </LanguageGate>
  );
}
```

The eye now stays closed on screen for a while, and the middle of its lid shows a flaw: the rows of scales are drawn in circles and shrink to a point. In `skin()`, in the scene shader of the eye, replace

```glsl
  vec4 s = tapSkin(suv, lod);
  if (tier > 0.) s = mix(s, tapSkin(suv * 2. + vec2(.37, .11), lod + 1.), tier);
```

with

```glsl
  vec4 s = tapSkin(suv, lod);
  if (tier > 0.) s = mix(s, tapSkin(suv * 2. + vec2(.37, .11), lod + 1.), tier);
  vec2 sn = s.r * et + s.g * er;
  /* the middle of a closed lid: rows drawn in a circle would shrink to a point, so a flat patch of the same skin takes over */
  float mid = smoothstep(.80, .46, rho);
  if (mid > 0.){
    vec2 fuv = q * 2.6 + vec2(.21, .37) + (vec2(vnoise(q * 3. + 11.), vnoise(q * 3. + 47.)) - .5) * .22;
    float fl = log2(1024. * 2.6 * px);
    vec4 fs = tapSkin(fuv, fl);
    if (tier > 0.) fs = mix(fs, tapSkin(fuv * 2. + vec2(.37, .11), fl + 1.), tier);
    float w = smoothstep(-.10, .10, (fs.b - s.b) * .5 + mid * 2. - 1.);
    s = mix(s, fs, w); sn = mix(sn, fs.rg * vec2(1., 1.2), w);
  }
```

and, a few lines below, `vec2 nx = (s.r * et + s.g * er) * 1.15 * (1. - lip);` with `vec2 nx = sn * 1.15 * (1. - lip);`.

### 4.5 The hero waits for the choice

When the screen is up, the opening of the hero must not play behind it. Where its intro timeline is created:

```ts
if (document.documentElement.dataset.gate === "on") {
  intro.pause(0);
  const go = (e: Event) => { e.preventDefault(); intro.play(0); };     // preventDefault: "I open my own eye", so the screen only fades
  window.addEventListener("beast:enter", go, { once: true });          // remove it on cleanup
}
```

Meanwhile the eye of the hero is created as today but does not draw: it resumes on `beast:enter`. Do the same for every other intro that plays on load (the gold names of the robot pages, the "You blinked. It didn't." timer): they start on `beast:enter`, without `preventDefault()`.

### 4.6 The two buttons that bring it back

- In both headers, after "Menu": `<LanguageButton className="header-slim-link" />`. It shows "EN", "FR"…
- In the menu, under the list, in the small text style: `<LanguageButton full onClick={closeMenu} />`. It shows "Language  English".

### 4.7 Every sentence goes through `t`

```tsx
const { t, f, lang } = useLanguage();
<h2 className="t-title">{t("The man who feeds them.")}</h2>
```

- The key is the exact English sentence of today. Straight and curly apostrophes both work. English needs no dictionary, so the English site does not change by one letter.
- Go through all eight pages, the menu, the footer, the notices, the 404 and error pages, the "Still watching." tab title, and every `aria-label`. Sentences kept in constants (`facts.ts`, the answers, the menu) stay in English there and are translated where they are shown: `t(item.title)`.
- The sound button: `t("Sound: on")` or `t("Sound: off")` on a computer and as its `aria-label`, `t("Sound")` alone on a phone. The motion switch: `t("Motion: on")`, `t("Motion: off")`.
- **Never translated**: Beast FX, Vitalii Kosov, My AI Gold, The Invincible, Unstoppable Portfolio, Unstoppable, Most Wanted, My AI Gold 3.0, Original Logic, Modified Logic, Updated Logic, Best Patterns Only, Drawdown Guard, PROP, MQL5, MetaTrader, broker names, market codes, the titles of the four research papers, the gold lettering. Do not send them through `t`.
- A label made of a name and a sentence is assembled: `` `${t("High risk")}, Weltrade` ``, `` `01, Original Logic, ${t("Target and trailing stop")}` ``.
- Sentences that contain a number, an amount or a date use these keys, with the words in braces as variables: `t("{n} of {total}", { n: 57, total: 81 })`.

```
{price}, or {year} for one year.
{price}, or {year} for one year. 15 activations.
For MetaTrader 4: {price}.
Rated {stars} out of 5 from {reviews} reviews, {demos} demos downloaded.
{demos} demos downloaded.
Gold moves {win} the right way, or {loss} the wrong way
Target {amount}
Stop {amount}
{x} times {preset}
{x} times the average loss
{n} of {total}
{n} trades, started with {amount}.
{n} markets
{won} winning months out of {months}.
{won} winning month out of {months}.
Growth since {month}
Monthly growth in percent: {list}.
Open trades included, the account stood at {amount}.
Read on MQL5 on {date}.
Nine live accounts, three robots, different risk levels. MQL5 keeps the score, read here on {date}.
Profit factor {factor} over {n} trades
{from} to {to}
For My AI Gold, {amount} or more is recommended, and at least the step of the risk preset you choose: {step} for Conservative.
{amount} or more
{amount} or less
{robot}, low risk
{robot}, normal risk
{robot}, high risk
{robot}, full portfolio
{robot}, minimum, with fewer strategies
```

- A paragraph that joins several of these sentences is translated piece by piece and joined with a space: the price line (`{price}, or {year} for one year.` then `{demos} demos downloaded.` then `MQL5, ` and the date), the line under each account (its note, then `Read on MQL5 on {date}.`), the note of the tests ("Simulated on past prices. Not real trading." then "Strategy 05, the default, …").
- Never write a number, an amount, a percentage or a date by hand any more. `f` writes them the way each language does: `f.number(1809)`, `f.percent(173.93, 2, true)`, `f.money(899.95, 2)`, `f.date(2026, 12, 23)`, `f.month(2026, 6)`, `f.monthShort(6)`. Do not use `Intl` or `toLocaleString`: the server and the browser do not always agree. Keep dates as numbers in `facts.ts`.
- The two quotes of Vitalii: `f.quote(t("…"))`, so each language gets its own quotation marks.
- When a number is styled inside a sentence, keep the style: `const [before, after] = t("{x} times the average loss", { x: "|" }).split("|");`.
- The privacy page now says "Your choices: language, sound on or off, motion on or off. They stay in your browser." instead of the "Two choices" paragraph, and its description becomes "Privacy on the Beast FX website: the choices it keeps in your browser, and its links to MQL5, which open the MQL5 website and its own rules."
- If you meet a sentence that has no translation, add it to `languages.json` in the ten languages, one line per language, with its English text as the key. The translations already there are final: do not change them.

### 4.8 What moves must follow the language

- Scenes that read their text or measure it get `lang` in their dependencies and are rebuilt with it: the opening of the hero title, the lens openings of the titles, the labels of the candles and of the eleven markets. For the fall, only `d.setLines(lines)` with the five sentences in the new language.
- After a change of language, call `ScrollTrigger.refresh()` once the fonts are ready (`document.fonts.ready`).

### 4.9 Search engines

The sitemap lists the eight pages in the eleven languages, each with its `xhtml:link rel="alternate"` entries (`htmlLang(code)` gives the right codes, plus `x-default` for English).

**Done when**
- In a private window, `/` shows the closed eye and the eleven names, and nothing of the English page flashes before it. The question is in the language of the browser.
- Choosing 日本語 opens the eye on the Japanese site without reloading: the address is `/ja`, the title, the sentences of the fall, the menu and the tab title are Japanese, and the sound plays unless it was switched off on that screen.
- `/fr/live`, `/de/risk` and `/zh/my-ai-gold` opened directly show no language screen and are already in their language in the source of the page. "/" then goes straight to the language chosen earlier.
- Back, forward, reload and "open in a new tab" keep the language. The keyboard alone can choose one.
- In the preview, open the eight pages in French, then in Japanese: the console shows no line starting with `[languages]`. That line names every sentence that is missing or was left in English.
- Search the built browser files for "Il ne cille pas": it must not be there.
- At 360 px wide nothing overflows in German and Russian, the longest languages.
- The English site reads exactly as it did before.
