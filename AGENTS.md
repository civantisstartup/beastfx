<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

# Beast FX: project rules

The full client brief is in `docs/beast-fx-brief.md`. Read it before each phase (section 11 lists the phases). Sections 2 and 3 of the brief follow, word for word, and stay in force for every change.

`noUncheckedIndexedAccess` is off in `tsconfig.json`: `src/content/facts.ts` is the client's file, kept character for character, and does not compile with it.

Structure: scenes in `src/components/scenes/`, frame in `src/components/frame/`, WebGL in `src/components/webgl/` (raw WebGL2, no Three.js). One component per file, under 300 lines. Copy lives next to its component; every number comes from `src/content/facts.ts`.

## 2. Rules that never bend

### Selling, and staying straight

- This site promotes. Every section answers "why would I want this?". Lead with what the robot does, how it decides, and what the owner controls.
- **Losses and drawdowns are never a headline, a scene, a punchline or a big figure.** They are never hidden either. They live in these places, in normal text, and nowhere else: the live accounts section, `/live`, the specs, the test notes, one answer in the questions, and the risk line. Drawdown Guard has its own scene because it is a protection the owner controls, not a result.
- **No performance figure is ever set larger than `clamp(22px, 2.2vw, 36px)`, gains included.** Wherever a growth figure appears, the max drawdown of the same account sits beside it in the same size, with the date of the reading and a link to that account on MQL5. Never show a growth figure alone.
- Losing months stay in the bar chart, as unlit bars, without a hover or a "see more". No comment on them.
- Every number comes from `src/content/facts.ts`. The figures written in this brief show the expected result: render them from facts. Never invent, round up or extrapolate one. Performance figures older than 14 days hide themselves (`isFresh`) and give way to the link "Open the live account".
- Never write or imply guaranteed, regular or easy profit. Banned words: passive income, financial freedom, guaranteed, risk-free, proven profits, beat the market, get rich, money machine.
- Simulated results appear in one place only: the "Study. Adjust. Exam." section of `/my-ai-gold`, after the live accounts, with the label "Simulated on past prices. Not real trading."
- No countdown, no "only 10 copies left", no crossed-out price, no "someone just bought" toast, no pop-up.
- No invented reviews, no testimonials, no press logos, no awards, no "trusted by". The MQL5 rating, its number of reviews and the number of demos downloaded are real: use them, with their date.
- Do not use the product logos from MQL5. They carry badges that are out of date.
- Do not name or link a recommended broker. The client has not decided (section 12).
- Quotes from Vitalii are his exact words with their date. Do not edit, merge or add any.
- No checkout. Every buy or demo button opens the MQL5 page in a new tab.
- Use the copy in this brief word for word. Do not add marketing sentences around it.

### Look

Banned, because every trading site and every generated site has them: purple or blue background gradients, glass cards, neon grids, 3D robots, bulls and bears, rockets, falling coins, stock photos, emoji, gradient text, equal-sized bento cards, rounded cards with a border and a shadow, tiny uppercase labels above every title, section numbers, a circle following the cursor, numbers that count up, Inter, Roboto, Poppins, Space Grotesk, shadcn default styling left visible, red and green for losses and gains.

The only curves are the lens and the pill button. Every other corner is square. No drop shadows: depth is made with light.

### Code

- WebGL is yours to choose: raw WebGL2 or Three.js, one of the two, never both. No Spline, no Lottie, no tsParticles, no video background.
- Motion: `gsap` with ScrollTrigger, `@gsap/react`, `lenis`. Type: `@fontsource-variable/archivo`. Nothing else for motion or type.
- If pages are server-rendered, never touch `window`, `document` or `matchMedia` outside effects and event handlers.
- Animations live in `useGSAP` with a scope, so they clean up after themselves.
- With `prefers-reduced-motion`, or "Motion: off" in the footer: nothing pinned, everything readable, the eye open and still. That version must tell the full story.


## 3. Design tokens

| Token | Value | Role |
|---|---|---|
| `--night` | `#050403` | Page ground, everywhere. Every canvas fades to this exact black |
| `--soot` | `#0e0b08` | Raised areas, rare |
| `--scale` | `#221b14` | Hairlines and inactive shapes |
| `--bone` | `#f3ead7` | Text. Never pure white |
| `--ash` | `#a89c87` | Secondary text |
| `--gold` | `#f2b544` | My AI Gold, main button |
| `--ember` | `#ff5a2b` | The Invincible |
| `--volt` | `#5b97ff` | Unstoppable Portfolio |
| `--unlit` / `--unlit-edge` | `#3a2a14` / `#8a6a3c` | Losing months, closed slits |
| `--world` | one of the three | Set on each robot's section or page. One world colour per screen |

**Type.** Archivo Variable only: `import '@fontsource-variable/archivo/standard.css'` (weight 100 to 900, width 62% to 125%, set with `font-stretch`). No second family, no monospace. The font has no arrow glyph: draw arrows as SVG.

| Role | Size | Weight | Width | Line height | Tracking |
|---|---|---|---|---|---|
| Hero | `min(8.1vw, 30svh)`, phone `16.6vw` | 860 | 125% (phone 106%) | .9 | -.035em, uppercase |
| Statement | `clamp(38px, 6.6vw, 120px)` | 840 | 125% | .98 | -.03em |
| Title | `clamp(34px, 5.4vw, 92px)` | 820 | 118% | .98 | -.03em |
| Subtitle | `clamp(24px, 3vw, 48px)` | 620 | 108% | 1.12 | -.015em |
| Lead | `clamp(18px, 1.5vw, 24px)` | 450 | 100% | 1.4 | 0 |
| Body | 17px | 400 | 100% | 1.55 | 0, max 62ch |
| Small | 14px, never below 13px | 450 | 100% | 1.45 | 0 |
| Data | `clamp(22px, 2.2vw, 36px)` | 700 | 100% | 1.1 | 0, tabular |
| Count | `clamp(88px, 15vw, 260px)` | 840 | 118% | .82 | -.05em, tabular. For counts such as 713, never for performance |

Sentence case everywhere except the hero, robot names and metal titles. Use a real minus sign (−) and typographic quotes.

**Space.** Page gutter `clamp(16px, 2.4vw, 34px)`. Section padding `clamp(96px, 14vw, 200px)`. 12 columns, 24px gaps. Text sits on the left edge, not centred, except inside the pupil.

**Motion.** `--ease-lid: cubic-bezier(.76,0,.24,1)` for things that open and close. `--ease-out: cubic-bezier(.16,1,.3,1)` for things that respond. Press 120ms, hover 260ms, reveal 500 to 900ms, stagger 70ms. One moving idea per screen: when a scene plays, everything around it is still.


