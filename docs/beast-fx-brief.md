# BEAST FX: website build brief

You are the art director and the lead developer of the marketing website of **Beast FX**, the brand of Vitalii Kosov, an MQL5 developer who sells three trading robots ("Expert Advisors") for MetaTrader. The robots are sold on MQL5.com only. This site has one job: make people want these robots, then send them to MQL5 to try the free demo.

**The bar.** The clarity of an Apple product page. The staging of a Rockstar Games launch site. Take their standards, never their assets, layouts or fonts. A visitor must be stunned within three seconds, on a phone too.

**How to work**

1. Read this file to the last line before writing code. There is no existing code: you design and build everything.
2. The last part of this file is `src/content/facts.ts`, the data. Create it first, copied character for character.
3. Build **one phase per message** (section 11). Check it against its "Done when" list, correct what fails, then stop and say which phase comes next. A smaller phase finished at full quality is worth more than two half-done ones.
4. **The staging described here is the floor, not the ceiling.** If you see a stronger way to film the same idea, take it. What you may not change: the facts, the copy, the rules of section 2, the palette, the typeface, and the idea of the eye.
5. Put sections 2 and 3 in `AGENTS.md` at the root, so they stay in force for every later message.
6. Write your messages to me in French. The site itself is in English.
7. Do not ask design questions. If a fact is missing, leave the field out and list it in your last message. Never fill a gap with invented content.

When two rules collide: never say something false, then legibility and speed, then spectacle.

---

## 1. The idea

The brand is Beast FX. The developer's MQL5 handle is *darksidefx*. So the site starts in the dark, and something is looking at you.

One giant reptile eye opens. The iris is molten gold. The market is reflected on its cornea as candlesticks. It follows the cursor, and the cursor is the only light in the scene. Headline: **It doesn't blink.**

You scroll and fall into the pupil. The slit becomes a candlestick and swallows the screen. Inside, black, glowing candles and five short sentences. On the fourth, "It waits.", every light goes out. On the fifth, "Then it strikes.", they all come back.

That is the positioning: a predator, and you hold the leash. Vigilance, memory, patience, control. The site sells with precision and craft, never with a promised return.

Five devices build the whole site. Use them everywhere, add no others:

1. **The Eye.** Each robot is a beast with its own eye colour: gold, ember, volt. Same component, different palette.
2. **The Lid.** Everything that appears opens as a lens, like an eyelid. Sections, headlines, menu, page changes. One gesture for the whole site.
3. **The Slit.** Every choice is a row of closed vertical eyes. The chosen one opens and shows its pupil. Strategies, risk levels and accounts all work this way.
4. **The Width.** One typeface. Words widen from 62% to 125% as they arrive, so letters open like eyelids too.
5. **The Light.** The pointer is a torch. Scales and metal titles only show where it falls. There is no custom cursor: the light is the cursor.

---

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

---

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

---

## 4. The building blocks

Build these as reusable components. Their quality is the quality of the site.

### 4a. The Eye

One component, driven by a plain mutable object that GSAP tweens and the render loop reads every frame. Fields: `open` (lids, 0 closed, .8 resting stare, 1 wide open), `pupil` (0 thin slit, 1 fully dilated), `candle` (pupil shape, 0 slit, 1 candlestick), `dive` (camera, 0 outside, 1 inside the pupil), `chart` (strength of the market reflection), `lit` (1 = rising candles glow, 0 = every candle goes dark), `power` (light of the iris), `scale`, `cx`, `cy`. A `palette` prop, `gold`, `ember` or `volt`, that cross-fades when it changes.

**What it must look like.** A frame from a film, not an illustration. If it could pass for a vector icon, a cartoon or a planet, it is not finished.

- **Shape.** An almond, wider than tall, tilted by about five degrees: that tilt is the menace. The upper lid is a high arc, the lower one flatter. Sharp corners.
- **Iris.** Dense radial fibres of several sizes, broken by marbled, uneven dark patches like tortoiseshell. Four tones: gold `#190a02 #97560f #f5b53a #ffedbd`, ember `#1c0302 #96180a #ff4d1c #ffd0a6`, volt `#02071f #0f34b4 #3f86ff #d6e8ff`. A burning collar around the pupil, darkness at the outer edge. The side opposite the light glows more, because the cornea focuses light there.
- **Pupil.** A vertical slit with pointed ends, almost as tall as the iris. Pure black.
- **Skin.** Reptile scales in relief around the eye, small at the rim and larger away from it, with a fold above the lid. Wet highlights. Visible only where light falls: from the pointer, and from the iris spilling onto the lids. The rest is black.
- **Cornea.** A small curved window of candlesticks reflected at the upper left, drifting slowly. A soft catchlight that moves with the pointer. A thin bright tear line along the lower lid.
- **Finish.** Soft bloom, a little grain so that dark gradients do not band, a few slow embers in the air. The canvas melts into `--night` on every side: no visible edge.

**How it behaves.** The eye follows the pointer with a short delay, and the pointer carries the light. After 2.6 seconds without movement, the light wanders and the eye makes small, sudden predator jumps every 1.3 to 4 seconds. On touch screens it lives by itself and glances at each tap.

**How to get there.** A full-screen fragment shader is the natural tool. Bake the iris (in polar coordinates) and the scales (tileable, with normals) into textures once at start, and only light and combine them every frame: it stays fast on phones. A generated texture is allowed for the skin or the iris if it holds no text and no watermark, but lids, pupil, light, reflection and dive stay in real time. Tone-map on the brightest channel, or gold will turn yellow and ember orange. Cap the pixel ratio at 1.5, lower the internal resolution when frames are slow, pause off screen, survive a lost context. Without WebGL, show a still eye made with gradients.

### 4b. The metal title

The robot's name machined out of metal: gold for My AI Gold, obsidian for The Invincible, chrome for Unstoppable. Real bevels, brushed faces, a bright edge. In the dark it is barely visible: a light crosses it from left to right as you scroll, and the pointer takes over when it moves. Three uses on the site: the three robot names. On phones the name stacks on two lines. Always paired with a real, visually hidden heading.

### 4c. The Lid

One function that returns a `clip-path` polygon: a lens from a flat horizontal line (0) to larger than the element (1). Scenes and images open with it in 900ms, headlines in 500ms while their width goes from 62% to its final value. Remove the clip-path at the end. Page changes use it too, with View Transitions: the old page closes like an eyelid in 420ms, the new one opens in 720ms.

### 4d. The Slit picker

A row of thin upright lenses, closed, in `--unlit-edge`. The chosen one widens into an open eye in the world colour, with a black slit pupil in the middle. Under it are real radio buttons: it works with the mouse, touch and the arrow keys. Used for the ten strategies, the seven risk levels and the nine accounts.

### 4e. The month bars

A gain is a lit bar in the world colour, with a soft glow. A loss is an unlit bar hanging under the line, `--unlit` with an `--unlit-edge` outline. Value above or below each bar, month under it. When the chart arrives, lit bars rise from left to right in 700ms, 70ms apart, then unlit ones drop. The vertical scale never covers less than 30 points, so a quiet account looks quiet.

### 4f. Plumbing

- Smooth scroll with Lenis, driven by GSAP's clock, mounted once. Every scene is measured again when fonts load and when the page changes height.
- Eyes and metal titles below the first screen mount only when they come near the viewport: browsers limit the number of live WebGL canvases.
- One function decides whether motion is off: the footer switch first, then the system setting.

---

## 5. The frame around every page

**Logo.** An eye whose pupil is a candlestick: a horizontal lens in bone, with a candle (body and two wicks) cut out in the middle. Beside it, "Beast FX", weight 800, width 118%. The same drawing is the SVG favicon, gold on night.

**Header.** Over the heroes: logo on the left, outlined pill "Live accounts" on the right. After the hero: a slim bar that slides in when scrolling up and hides when scrolling down, with the logo, "Robots" (opens the menu), "Live accounts", and one gold pill, "Try the free demo", which goes to the MQL5 page of the robot currently on screen.

**Menu.** Full screen, opens as a lens from the button. Left: My AI Gold, The Invincible, Unstoppable Portfolio, Live accounts, The maker, Start, set as Title at 62% width. Hovering or focusing a line widens it to 118%. Right: one Eye that takes the palette of the hovered robot and squints (`open .45`) on the others. Escape closes it, focus is trapped, and the page behind does not scroll.

**Risk line.** One component, this exact text: "Trading gold, forex and CFDs is risky and you can lose all of your capital. Past results do not predict future results." It appears once in every section that shows a buy or demo button or a performance figure, in Small, ash. Never bigger, never missing, never reworded.

**Offer block.** One component used on title cards and robot pages: gold pill "Try the free demo" (MQL5, new tab), a second link ("See how it works" on the home page, "Buy or rent on MQL5" on the robot's own page), then in Small, ash: "$899.95, or $499.95 for one year. Rated 4.47 out of 5 from 37 reviews, 14,441 demos downloaded. MQL5, 22 December 2026." Built from facts for each robot. No rating when there is none.

**Holiday notice.** `notice` in facts is one small line on `/live` and in the Start chapter. It removes itself after its date. Nowhere else.

**Footer.** Logo, page links, MQL5 profile, Telegram, email, owners' Discord ("For owners. Your purchase is checked when you join."), legal pages, a "Motion: on / off" switch that stores the choice, the risk line, then: "Beast FX sells software through MQL5. It does not manage money and does not give investment advice. MetaTrader and MQL5 are trademarks of MetaQuotes Ltd, which is not affiliated with Beast FX."

**Tab title.** When the tab is hidden the title becomes "Still watching." and returns to normal on focus.

**404.** A closed eye, full screen. "Nothing here. It checked." It opens when the visitor moves. Button: "Back to the light".

---

## 6. Home page, chapter by chapter

### Chapter 1: the eye

Black for a quarter of a second. A thin slit of light. A pause. Then the eye opens in one second to its full stare, and the pupil tightens as it adapts. The headline opens with it, from 62% to 125% width.

- Headline, bottom left, one line on desktop: "It doesn't blink."
- Under it: "Automated trading for MetaTrader." and on the next line "No sleep. No emotion. No hesitation." In Small, ash: "Trading involves risk. You can lose your capital."
- Bottom right, gold pill: "Meet the beasts" (scrolls to chapter 3).
- Hidden detail: after nine seconds without moving, "You blinked. It didn't." appears in ash between the two.

### Chapter 2: the fall

Pinned, 520% of the screen height, scrubbed. The headline fades up. The lids open wide, the pupil dilates and changes from a slit into a candlestick, and the camera falls through it until it fills the screen. Inside, darkness: large glowing candles drift behind the text. Five sentences open and close in turn, centred, as Statement:

1. "It doesn't get tired."
2. "It doesn't get greedy."
3. "It doesn't get scared."
4. "It waits." Every candle goes dark at once. Hold this one almost twice as long as the others.
5. "Then it strikes." Every light comes back, brighter than before.

The text stays readable over the candles at all times.

### Chapter 3: the three beasts

Full screen, three vertical panels side by side, three closed eyes in the dark. Hovering or focusing one opens it, widens its panel to more than twice the others, and widens its name from 62% to 112%. On phones the panels stack, and each eye opens when it reaches the middle of the screen. Each panel links to the robot's page.

- **My AI Gold** (gold). "Hunts one thing." "Gold, on the one-hour chart. Ten strategies, seven risk levels."
- **The Invincible** (ember). "One shot at a time." "Gold again, with different instincts. One position, one stop, one target."
- **Unstoppable** (volt). "Eleven markets at once." "Thirteen momentum strategies, run from a single chart. No AI, on purpose."

### Chapter 4: My AI Gold (`--world: gold`)

**Title card.** Full screen: metal title "MY AI GOLD". Subtitle: "Ten strategies. Two decisions." Lead: "Pick how it hunts. Pick how hard it bites. It does the rest, on the one-hour gold chart." Offer block, risk line.

**The wall of scales.** Title: "Every scale is a market it remembers." Pinned, 280%, scrubbed. My AI Gold compares the market with a fixed library of price patterns, and there are 713 of them in the original logic. 713 is exactly 31 × 23. So the screen becomes the beast's skin: 31 columns by 23 rows of overlapping upright lens-shaped scales (23 by 31 on phones), every second row shifted by half a scale. Dark, lit only near the pointer.

Three stages. The big figure (Count) changes with a lid reveal, it does not count:

1. **713**, "patterns in the Original Logic". "Compiled by its author. It reads the list from the top and stops at the first one that looks close enough." A line of light sweeps the scales one after the other from the top, then one scale opens like an eye: gold, glowing, with a slit pupil. Then again.
2. **141**, "in the Updated Logic". "Selected with Random Forest on prices from 2015 to 2022, then frozen. It compares them all, keeps the closest, and only trades with the trend." 572 scales sink into the dark in random order. Now all the others light up together for an instant, and only the closest one opens.
3. **102**, "in Best Patterns Only". "The strictest set. Fewer trades." 39 more go.

Small: "Illustration. These lights are not live signals. Nothing learns while it trades: the library is fixed."

**Pick how it hunts.** One screen. Left: the title "Pick how it hunts.", the name of the family, its text, and three rows: "Way out", "Trailing stop", "Ends when". Right: the ten strategies as a slit picker, numbered 01 to 10, grouped 1, 1, 4, 4, with 05 open by default. Under it, one trade drawn to scale: the entry line, the target zone above lit in gold, the stop zone below unlit, a price line that climbs in steps to the target, and a dotted trailing stop when there is one. Every change redraws the trade in 700ms at the same scale, so a $50 target is visibly taller than a $30 one. For strategies 03 and 07, target and stop have no fixed value: they breathe. "Ends when" reads "Gold moves $30 the right way, or $40 the wrong way", or "Target and stop follow gold's volatility, with a cap on the stop". All data in `strategies` and `families`.

**You choose how hard it bites.** Full screen. One giant Eye, and at the bottom a slit picker with seven positions, a real `<input type="range">`. The eye obeys: from the first to the last, `open` goes from .42 to 1, `pupil` from .04 to .95, `power` from .55 to 1.3. On the last one the iris turns to ember. The name of the preset in Statement, its text, then two facts in Data: "Trades 0.01 lot for every" ($3,000 to $300) and "Position size" ("The smallest", then "1.2 times PROP" up to "10 times PROP"). Conservative is open by default. All data in `presets`.

**Hit your limit, and it closes its eyes.** Pinned, 190%. Under the title, an account line is drawn from the left across the full width while you scroll, with a point of light at its tip. It climbs, turns, and falls towards a dashed line, "Your limit". At 62% of the scroll it touches it, and in that instant the whole scene shuts like an eyelid in 420ms, leaving one thin line of gold. Under it: "That's enough for today." Then: "Set a limit for the day, one for the whole account, or both. When it is reached, no new trade opens. Trades already open keep their stops." and in ash: "The daily limit lifts the next day. The account limit remembers your highest point, even after a restart, and can also close its open trades if you ask it to. Both are off until you set them."

### Chapter 5: The Invincible (`--world: ember`)

**Title card.** Metal title "THE INVINCIBLE", obsidian. Subtitle: "One shot at a time." Lead: "One position. One stop. One target. Then it waits for the next setup." Offer block, risk line.

**One shot.** Pinned, 260%, SVG. A thin price line enters from the left. At the entry point two horizontal lines open like lids: the target above, the stop below, drawn to scale with the stop twice as far as the target. Captions appear in turn at the lower left, as Subtitle:

1. At entry: "It goes in with both exits already set."
2. While the price hesitates: "No second bet. No averaging down. It holds."
3. The price touches the target, which lights up in ember across the whole width: "Taken."
4. Everything clears. One ember eye fills the screen, half closed (`open .4`): "Then it waits."

### Chapter 6: Unstoppable Portfolio (`--world: volt`)

**Title card.** Metal title "UNSTOPPABLE", chrome. Subtitle: "Eleven markets at once." Lead: "Thirteen momentum strategies, run from a single EURUSD chart." Offer block, risk line.

**Convergence.** Pinned, 260%. Eleven thin lines cross the whole screen, each with its own rhythm and its name at the left edge in Title at 62% width: USDJPY, EURJPY, CADJPY, GBPJPY, GBPUSD, XAUUSD, NAS100, DE40, US30, JP225, BTCUSD. As you scroll they bend towards the centre and merge into one bright volt line, which draws a single chart frame labelled "EURUSD, H1". Hovering a name lights its line and dims the ten others. Captions in turn: "Five currency pairs. Gold. Four stock indices. Bitcoin." then "One chart runs them all." then "Small losses. Bigger wins." then "And no AI in this one. On purpose."

### Chapter 7: the live accounts

Title: "Your turn to watch." Lead: "Nine live accounts, run with the developer's own money and recorded by MQL5, trade by trade. Open any of them."

One screen. Left: the title, the lead, then the robot's name, the account and its broker, and four facts in Data, all the same size: "Growth since August 2026" +55.55%, "Max drawdown" 15.4%, "Trades" 672, "Started with" $421.48. Then in ash: the account's note (`noteOf`), "Read on MQL5 on 22 December 2026." and the link "Open the live account". Then an outlined pill, "Load live data from MQL5", which replaces itself with the official widget (`widgetUrl`, iframe 220 × 140). It loads only after that click, so no third party sees the visitor without their choice and no cookie banner is needed.

Right: the nine accounts as a slit picker, grouped by robot with its name under each group, each in its own world colour, and the month bars of the open one. `featured` in facts says which one is open first. An account with no trade yet shows a single closed line of light instead of bars. Risk line.

Then the quote, in Subtitle: "The real question is how these systems perform in actual live trading over an extended period." Vitalii Kosov, 13 December 2026.

### Chapter 8: the maker

Title: "The man who feeds them." Lead: "Vitalii Kosov builds every beast himself, runs them with his own money, and answers his own messages."

`timeline` from facts as one vertical price line drawn by the scroll, with a node per event, growing brighter from 2023 to today. On phones the line stays on the left edge.

Quote, in Subtitle: "If unsuccessful experiments were a reason to stop developing, nobody would ever innovate." 18 December 2026.

Then, as Subtitle, "Why not just ask ChatGPT to trade?" with the text "He tried, in 2023. General chatbots were not built for this, and researchers keep testing it." and four links, titles as they are: "StockBench: Can LLM Agents Trade Stocks Profitably In Real-world Markets?" (arxiv.org/abs/2510.02209), "LiveTradeBench: Seeking Real-World Alpha with Large Language Models" (arxiv.org/abs/2511.03628), "TradeTrap: Are LLM-based Trading Agents Truly Reliable and Faithful?" (arxiv.org/abs/2512.02261), "LLM Trading Agents Earn Beta, Not Alpha: A Look-Ahead-Free Benchmark" (arxiv.org/abs/2611.19530).

### Chapter 9: start

Title: "Test it before you trust it." Four steps on one horizontal line that lights up as you scroll, one lens per step:

1. "Run the free demo." Download it on MQL5 and replay it on past prices in the MetaTrader Strategy Tester.
2. "Then a demo account." Buy or rent, and let it trade with play money for a few weeks.
3. "Then go live, gently." Start on the lowest risk. A raw spread or ECN account is recommended, and a VPS keeps it running when your computer is off.
4. "Then give it time." Judge the gold robots over 3 to 4 months, Unstoppable over 6 to 12. A week proves nothing, good or bad.

### Chapter 10: straight answers

Title: "Straight answers." Accordion, one open at a time, each answer opens as a lens.

- **What do I actually get?** A program that runs inside MetaTrader, on your own broker account. You choose the risk, it does the trading. Your money stays with your broker.
- **Is there really AI inside?** In My AI Gold, the updated library of patterns was selected with Random Forest, a machine-learning method, on prices from 2015 to 2022. The robot then trades with that fixed library. It is not a chatbot, and it does not change while it trades. Unstoppable has no AI at all.
- **Do they use martingale or grid?** No grid and no averaging down in the gold robots: every trade has its own stop loss. My AI Gold has an optional Recovery setting, off by default: after a losing trade, the next ones keep the same size until the loss is recovered.
- **How much money do I need?** For My AI Gold, $1,000 or more is recommended, and at least the step of the risk preset you choose: $2,500 for Conservative. (Then a small table built from `deposit` in facts for the two others.)
- **Will it make me money?** Nobody honest can promise that. Run the free demo, then open the nine live accounts: you will see good months and bad ones. Past results do not predict future results.
- **Which broker?** Any broker with MetaTrader, a hedging account and a low spread. Raw spread or ECN accounts are recommended. Results differ from one broker to another.
- **Can I use it for a prop-firm challenge?** My AI Gold has a PROP preset that holds one trade at a time, and optional daily and total loss limits. Every firm has its own rules, so check yours. Passing is never guaranteed.
- **Where do I buy it?** On MQL5 only. A licence comes with 15 activations. You can also rent for one year. Version 3.0 of My AI Gold was free for every owner.
- **Is there a manual?** For My AI Gold, yes: in 14 languages, with 70 ready-made presets.
- **Who answers me?** Vitalii, by private message on MQL5. Owners also have a private Discord.

### Chapter 11: the last look

Full screen. The Eye in gold, `open .9`, `pupil .3`. Statement: "Look it in the eye." Lead: "The demo is free. The results are public. The decision is yours." Buttons: "Try My AI Gold for free", "See the live accounts". Risk line.

As the visitor scrolls to the very bottom, the lids close (scrubbed) and the last line of light becomes the top border of the footer.

---

## 7. The three robot pages

Shared structure, in this order. The page sets `--world`.

1. **Hero**, full screen. The Eye in the robot's palette in the upper half, the metal title under it, then two columns: hook (Subtitle) and lead on the left, Offer block on the right, risk line below. The eye opens in one second, the light crosses the name once, and the lids close as you scroll away. Same header as the home hero.
2. **Local bar**, sticky after the hero: robot name, anchors (How it works, Live, Specs), price, gold pill. On phones only the name, the price and the pill.
3. The scenes listed below.
4. **Your turn to watch**, limited to this robot's accounts. All of them.
5. **Specs.** Title: "The fine print, in normal print." Two columns of plain rows with hairlines, no cards: market, timeframe, platform, the robot's `rows`, `deposit`, "Give it time" ("Judge it over 3 to 4 months, not over a week."), price with rent and activations, version with its date.
6. **Start** (chapter 9), the questions that concern this robot, then the closing eye.

**/my-ai-gold.** Hook "Hunts one thing." Lead "Gold, on the one-hour chart. Ten strategies, seven risk levels, and limits that you set." Scenes: the wall of scales, **Five gates**, pick how it hunts, how hard it bites, the limit. After the live accounts: **Study. Adjust. Exam.** Before the footer: `versions` from facts as plain rows.

- **Five gates.** Title: "Most signals die here." Pinned, 300%, SVG. Five lenses in a row, closed. Twelve sparks are launched by the scroll. A lens opens when a spark passes and stays shut when it dies. Eleven die (3 at the first gate, 2, 3, 2, 1), one goes through all five and becomes a candle with its stop and target already drawn. Labels: "Momentum. Nothing happens until the market moves with force." "Pattern. It must look close enough to something in the library." "Trend. The bigger trend must agree." "Volatility. The threshold follows the price of gold." "Conditions. Too wide a spread, or a day you switched off: it stays out." Small: "The Updated Logic, simplified. The number of sparks is an illustration, not a measured rate."
- **Study. Adjust. Exam.** Three columns from `simulated`. Each word opens like an eyelid as it arrives, in Statement, then the years, the role of the period, and "Profit factor 1.59 over 809 trades" in body size. Under them, in Small: "Simulated on past prices. Not real trading. Strategy 05, the default, in the developer's own simulator. Profit factor is total gains divided by total losses: above 1, the gains are larger." Then "Test notes", closed by default, which opens the list `simulated.notes`.

**/the-invincible.** Hook "One shot at a time." Lead "Gold, on the thirty-minute chart. One position, one stop, one target. Then it waits for the next setup." Scenes: One shot (chapter 5) in full, then **"Different instincts."** Two eyes face each other, gold on the left, ember on the right. "Both hunt gold. My AI Gold reads the one-hour chart, The Invincible the thirty-minute one. Different entries, separate decisions."

**/unstoppable-portfolio.** Hook "Eleven markets at once." Lead "Thirteen momentum strategies, run from a single EURUSD chart. No AI, on purpose." Scenes: Convergence (chapter 6) in full, then **"Small losses. Bigger wins."** For each of the three accounts, two lens shapes whose heights are the average win and the average loss from facts, drawn to scale. Text: "It wins fewer than half of its trades. It does not need more: so far, its average win is 1.5 to 2.3 times its average loss." Small: the date of the reading, then the risk line. Then **"Runs from one chart"**: open EURUSD H1, attach the robot, choose risk and markets.

---

## 8. `/live`

Title: "On the record." Lead: "Nine live accounts, three robots, different risk levels. MQL5 keeps the score, read here on 22 December 2026." Then the holiday notice while it lasts.

One full-width row per account, grouped by robot in its world colour: name and broker, growth, max drawdown, trades won ("42 of 57", computed from `trades` and `won`), starting deposit, month bars, note, link to MQL5, and the "Load live data from MQL5" button. A filter by robot (three slits) and a sort by growth, drawdown or age.

At the end: "High-risk accounts start small and take big positions: they show how far it can go, both ways. Low-risk accounts start with more and take small positions. Give any of them months, not days." Risk line.

---

## 9. Other pages

- `/risk`: the full risk text in plain words: leverage, possible loss of all capital, past results, differences between brokers, software faults and connection loss, no personal advice.
- `/terms` and `/privacy`: page structure with clear "to be completed by the client" fields for the legal entity, address and contact. Do not invent legal details. No analytics and no cookies until the client asks.

---

## 10. Engineering

**Files.** Scenes in `src/components/scenes/`, the frame in `src/components/frame/`, WebGL in `src/components/webgl/`. One component per file, under 300 lines. Copy lives next to its component, numbers never do.

**Pinned scenes.** ScrollTrigger with `pin: true`, `scrub: .8`, `anticipatePin: 1`, created in page order.

**Phones.** Same story, own staging, not a shrunk desktop. Pins are 30% shorter. Horizontal scenes turn vertical. Tap replaces hover. Targets are at least 44px. No sideways scroll at 360px.

**Speed.** On a mid-range phone: largest paint under 2.5s, layout shift under 0.05, no long task over 200ms after the first second. Home JavaScript under 250KB compressed. Scenes below the fold load on demand. At most two eyes drawing at the same time.

**Access.** One `h1` per page. Every metal title has its real heading. Text contrast 4.5:1 or better. Focus ring: 2px bone, 4px offset, always visible with the keyboard. Pickers are real radio buttons, sliders are real inputs. Animated scenes have a text equivalent.

**Search and sharing.** Titles: "Beast FX: trading robots for MetaTrader by Vitalii Kosov", "My AI Gold: gold trading robot for MetaTrader", "The Invincible: gold robot, one trade at a time", "Unstoppable Portfolio: 13 strategies, 11 markets", "Beast FX live accounts, month by month". Descriptions of 120 to 155 characters written from this brief. A 1200 × 630 share image: the open gold eye with the headline. No rating markup in structured data.

---

## 11. Phases

**Phase 1: the first ten seconds.** Facts file, tokens, plumbing, routes as empty pages, logo, header over the hero, footer, then the Eye, the hero, the fall and the three beasts.
Do not move on until the eye is worthy of a film poster. If you can take screenshots, look at the hero, the middle of the fall and the three beasts at 1440 × 900 and 390 × 844, list what is weaker than section 4a, correct it, and do that at least three times.
*Done when:* the eye opens within two seconds of loading and follows the mouse; its iris shows fibres and dark marbling, its skin shows scales in relief; scrolling falls through the pupil and the five sentences appear one by one; every candle goes dark on "It waits." and lights up again on "Then it strikes."; the three eyes open on hover and one by one on a phone; no error in the console; the calm version tells the same story without pinning.

**Phase 2: My AI Gold on the home page.** Chapter 4.
*Done when:* the wall has exactly 713 scales, then 141, then 102; the ten strategies redraw at the same scale and work with the arrow keys; the risk dial changes the pupil; the scene really shuts on the limit.

**Phase 3: the two other robots on the home page.** Chapters 5 and 6.
*Done when:* both scenes are at the level of the wall of scales; the stop of The Invincible is drawn at twice the distance of its target; each of the eleven names lights its own line.

**Phase 4: proof and people.** Chapters 7 to 11, slim header, menu, tab title, 404, page transition.
*Done when:* all nine accounts can be opened; growth and drawdown have the same size everywhere; the menu opens as a lens and works with the keyboard; moving from page to page closes and opens like an eyelid; the last eye closes into the line of the footer.

**Phase 5: the robot pages, `/live`, `/risk`, `/terms`, `/privacy`.**
*Done when:* each robot page keeps its own colour from top to bottom; exactly one spark passes the five gates; setting `asOf` to an old date hides every performance figure and keeps the links and widget buttons.

**Phase 6: finish.** Go through the site on a phone, a laptop and a wide screen and correct what is not at the level of the hero: timing, line breaks, empty zones, crowded zones. Then speed, access, search. Then an optional sound switch in the header, off by default, made with Web Audio only: a low hum, a heartbeat that quickens with the risk dial, a soft breath when a lid opens.

At the end of each phase, send a short list: what is done, what is missing, what you had to decide.

---

## 12. Waiting for the client's answer

Do not guess these. Follow what this brief says, and list them in your messages.

- **AI wording.** The MQL5 page of My AI Gold says "Custom Neural Networks". The developer's review of 21 December 2026 says Random Forest for the updated logic, and a base compiled by hand for the original one. This site follows the review. The same question is open for The Invincible.
- **Pattern counts** (713, 141, 102). Vitalii posted them himself in the user group. They are not in his guide.
- **Version 3.1.** Described in his review, not on MQL5 yet: the site says 3.0.
- **"The developer's own money".** He says so about his live accounts. To confirm for all nine.
- **Recommended brokers and affiliate links.** Left out until he decides and a lawyer has checked them for the countries he targets.
- **Legal entity, address, terms, domain name**, and approval of the legal sentence in the footer.

---

## The data: `src/content/facts.ts`

Create this file first, exactly as it is.

```ts
// facts.ts: the single source of truth. Every number on the site comes from here.
// Sources: MQL5 pages read on 22 December 2026 (evening), My AI Gold User Guide 3.00, developer review of 21 December 2026.
export const asOf = "2026-12-22";
/** Past 14 days a reading is stale: hide the figure and show "Open the live account on MQL5" instead. */
export const isFresh = (date: string, days = 14) => (Date.now() - Date.parse(date)) / 864e5 <= days;

export const links = {
  profile: "https://www.mql5.com/en/users/darksidefx",
  seller: "https://www.mql5.com/en/users/darksidefx/seller",
  group: "https://www.mql5.com/en/messages/01e8a2074442dd01",
  telegram: "https://t.me/beast_trade_fx",
  discord: "https://discord.gg/Grpyhmdmeb", // owners only, the purchase is checked on entry
  email: "darksidefx777@gmail.com",
};

/** One small line on /live and in the "Start" section until the date passes, then it disappears by itself. */
export const notice = { until: "2027-01-05", text: "Vitalii’s advice until 5 January: pause every robot. Holiday markets are thin and hard to predict." };

export const robots = [
  { slug: "my-ai-gold", name: "My AI Gold", world: "gold", metal: "gold", url: "https://www.mql5.com/en/market/product/194000",
    price: 899.95, rentYear: 499.95, rating: 4.47, reviews: 37, demoDownloads: 14441, activations: 15,
    version: "3.0", updated: "2026-12-15", released: "2026-09-04",
    market: "Gold (XAUUSD) only", timeframe: "H1", platforms: "MetaTrader 5. Also sold for MetaTrader 4.",
    mt4: { url: "https://www.mql5.com/en/market/product/206833", price: 499.95 },
    deposit: [["Recommended", "$1,000 or more, and never less than the step of your risk preset"]],
    judge: "3 to 4 months",
    rows: [
      ["Every trade", "A stop loss and a take profit from the moment it opens. No grid, no averaging down."],
      ["Weekend", "Closes its trades on Friday at 19:30 server time. Any weekday can be switched off."],
      ["Small accounts", "Below $1,000 it holds one trade at a time, two with the Original Logic."],
      ["Several strategies", "One chart and one Magic Number for each, on the Conservative or PROP preset, with $2,000 or more."],
      ["Recovery", "Off by default. When on, the trades after a loss keep that trade’s size until the loss is recovered."],
      ["Account", "Hedging, raw spread or ECN recommended. Smallest position 0.01 lot."],
      ["Leverage", "From 1:20 for PROP and Conservative, 1:50 up to Moderate, 1:100 up to High, 1:200 and above for every preset."],
      ["Runs on", "A VPS is recommended. It works day and night, five days a week."],
      ["Manual", "In 14 languages, with 70 ready-made presets."],
    ] },
  { slug: "the-invincible", name: "The Invincible", world: "ember", metal: "obsidian", url: "https://www.mql5.com/en/market/product/199923",
    price: 399.95, rentYear: 250, rating: 5, reviews: 6, demoDownloads: 3318, activations: 15,
    version: "1.23", updated: "2026-11-03", released: "2026-10-29",
    market: "Gold (XAUUSD) only", timeframe: "M30", platforms: "MetaTrader 5",
    deposit: [["Low risk", "$2,000 or more"], ["Normal risk", "$500"], ["High risk", "$300 or less"]],
    judge: "3 to 4 months",
    rows: [
      ["Every trade", "One position at a time, with its stop loss and its take profit already set."],
      ["Distances", "The stop can sit up to twice as far as the target."],
      ["Never", "No martingale, no grid, no hedging, no recovery."],
      ["Account", "Raw spread or ECN recommended, on a VPS."],
    ] },
  { slug: "unstoppable-portfolio", name: "Unstoppable Portfolio", world: "volt", metal: "chrome", url: "https://www.mql5.com/en/market/product/210620",
    price: 399, rentYear: 299, rating: null, reviews: 0, demoDownloads: 336, activations: 15,
    version: "1.11", updated: "2026-12-01", released: "2026-12-01",
    market: "11 markets", timeframe: "One EURUSD H1 chart runs everything", platforms: "MetaTrader 5",
    markets: ["USDJPY", "EURJPY", "CADJPY", "GBPJPY", "GBPUSD", "XAUUSD", "NAS100", "DE40", "US30", "JP225", "BTCUSD"],
    deposit: [["Full portfolio", "$3,000 or more"], ["Minimum, with fewer strategies", "$500"]],
    judge: "6 to 12 months",
    rows: [
      ["Style", "Momentum. It wins fewer than half of its trades and aims for wins larger than its losses: 1.5 to 2.3 times larger on its live accounts so far."],
      ["Markets", "USDJPY, EURJPY, CADJPY, GBPJPY, GBPUSD, gold, NAS100, DE40, US30, JP225, Bitcoin."],
      ["AI", "None, on purpose."],
      ["Setup", "Open one EURUSD H1 chart, attach the robot, choose the risk and the markets."],
    ] },
] as const;

export type Account = {
  id: number; robot: (typeof robots)[number]["slug"]; name: string; broker: string; server: string; start: number; balance: number; equity: number;
  growth: number; drawdown: number; trades: number; won: number; profitFactor: number | null; avgWin: number; avgLoss: number;
  first: string; months: number[]; widget: string; note?: string;
};
/** months: monthly growth in %, oldest first, starting at `first`. widget: official MQL5 embed code. */
export const accounts: Account[] = [
  { id: 2390451, robot: "my-ai-gold", name: "Low risk", broker: "IC Markets", server: "ICMarketsSC-MT5-3", start: 10000, balance: 10812.29, equity: 10812.29, growth: 8.12, drawdown: 10.4, trades: 57, won: 73.68, profitFactor: 1.26, avgWin: 92.49, avgLoss: -204.83, first: "2026-09", months: [8.09, 6.09, 4.06, -9.39], widget: "7frr", note: "Original Logic until 17 December 2026, Updated Logic since." },
  { id: 2397617, robot: "my-ai-gold", name: "High risk", broker: "Vantage", server: "VantageMarkets-Live 4", start: 300, balance: 425.24, equity: 425.24, growth: 41.75, drawdown: 32.6, trades: 53, won: 75.47, profitFactor: 1.24, avgWin: 16.41, avgLoss: -40.85, first: "2026-09", months: [0.66, 54.05, 26.91, -27.97], widget: "7frs", note: "Original Logic until 17 December 2026, Updated Logic since." },
  { id: 2389616, robot: "my-ai-gold", name: "High risk, Original Logic", broker: "Weltrade", server: "Weltrade-Live", start: 300, balance: 1564.43, equity: 1095.75, growth: 421.48, drawdown: 76.3, trades: 149, won: 75.16, profitFactor: 1.09, avgWin: 142.19, avgLoss: -396.25, first: "2026-05", months: [30.04, 56.75, 69.77, 122.02, 89.39, 37.64, 5.45, -75.31], widget: "7frq" },
  { id: 2404605, robot: "my-ai-gold", name: "Updated Logic", broker: "Weltrade", server: "Weltrade-Live", start: 5000, balance: 5000, equity: 5000, growth: 0, drawdown: 0, trades: 0, won: 0, profitFactor: null, avgWin: 0, avgLoss: 0, first: "2026-12", months: [], widget: "7frt", note: "Opened on 17 December 2026. No trade yet." },
  { id: 2396871, robot: "the-invincible", name: "High risk", broker: "Weltrade", server: "Weltrade-Live", start: 300, balance: 821.79, equity: 821.79, growth: 173.93, drawdown: 41.6, trades: 124, won: 83.06, profitFactor: 1.39, avgWin: 18.06, avgLoss: -63.73, first: "2026-06", months: [6.96, 24.65, 72.09, 9.59, 31.68, -32.68, 22.91], widget: "7fru" },
  { id: 2397761, robot: "the-invincible", name: "Conservative risk", broker: "IC Trading", server: "CapitalPointTrading-MT5-4", start: 2000, balance: 1709.83, equity: 1709.83, growth: -14.51, drawdown: 14.5, trades: 32, won: 65.62, profitFactor: 0.54, avgWin: 16.3, avgLoss: -57.5, first: "2026-11", months: [-3.49, -11.41], widget: "7frv" },
  { id: 2385993, robot: "unstoppable-portfolio", name: "Fusion Markets", broker: "Fusion Markets", server: "FusionMarkets-Live", start: 421.48, balance: 651.8, equity: 651.02, growth: 55.55, drawdown: 15.4, trades: 672, won: 44.34, profitFactor: 1.2, avgWin: 4.68, avgLoss: -3.11, first: "2026-08", months: [17.19, 25.97, 15.26, 0.76, -9.28], widget: "7frw" },
  { id: 2401030, robot: "unstoppable-portfolio", name: "IC Markets", broker: "IC Markets", server: "CapitalPointTrading-MT5-4", start: 5000, balance: 5214.79, equity: 5205.07, growth: 4.32, drawdown: 8.6, trades: 364, won: 35.16, profitFactor: 1.07, avgWin: 26.5, avgLoss: -13.47, first: "2026-10", months: [0.7, 9.88, -5.72], widget: "7frx" },
  { id: 2401032, robot: "unstoppable-portfolio", name: "RoboForex", broker: "RoboForex", server: "RoboForex-ECN", start: 600, balance: 658.5, equity: 658.26, growth: 10.12, drawdown: 15.5, trades: 220, won: 32.72, profitFactor: 1.14, avgWin: 6.93, avgLoss: -2.96, first: "2026-10", months: [-2.18, 26.67, -11.13], widget: "7fry" },
];
export const accountUrl = (id: number) => `https://www.mql5.com/en/signals/${id}`;
/** Official live widget, updated by MQL5. Fixed size 220 x 140. */
export const widgetUrl = (code: string) => `https://www.mql5.com/en/signals/widget/signal/${code}?t=dark`;
/** The account that is open when a section appears. Every other one is a click away. */
export const featured: Record<"home" | Account["robot"], number> = { home: 2385993, "my-ai-gold": 2390451, "the-invincible": 2396871, "unstoppable-portfolio": 2385993 };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const monthsOf = (a: Account) => a.months.map((v, i) => ({ m: MONTHS[(+a.first.slice(5) - 1 + i) % 12].slice(0, 3), v }));
export const sinceOf = (a: Account) => `${MONTHS[+a.first.slice(5) - 1]} ${a.first.slice(0, 4)}`;
/** The account's own note, plus its real value when open trades change the picture. MQL5 growth only counts closed trades. */
export const noteOf = (a: Account) => [a.note, a.equity < a.balance * 0.99 && `Open trades included, the account stood at $${a.equity.toLocaleString("en-US")}.`].filter(Boolean).join(" ");
/** 22 December 2026 */
export const longDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${+d} ${MONTHS[+m - 1]} ${y}`; };

/** Size of the pattern library in each logic of My AI Gold. Each pattern describes the market with 8 measures. */
export const patterns = { original: 713, updated: 141, best: 102, measures: 8 };

/** The ten strategies of My AI Gold (User Guide, section 5). Pips: 10 pips = $1 on the gold price, so a 400-pip stop is $40. */
export const families = {
  original: { name: "Original Logic", text: "The algorithm of the first version, untouched. Up to 2 trades at once, during set hours." },
  modified: { name: "Modified Logic", text: "The original, with extra session and volatility filters. Up to 2 trades at once." },
  updated: { name: "Updated Logic", text: "A stricter entry model with a trend filter, around the clock. Up to 3 trades at once." },
  best: { name: "Best Patterns Only", text: "Only the best signals of the updated model. Fewer trades, up to 3 at once." },
} as const;
export type Strategy = { n: string; family: keyof typeof families; exit: string; target: number | null; stop: number | null; trailing: string | null };
export const strategies: Strategy[] = [
  { n: "01", family: "original", exit: "Target and trailing stop", target: 250, stop: 400, trailing: "Original trailing" },
  { n: "02", family: "modified", exit: "Target and trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "03", family: "updated", exit: "Adapts to volatility", target: null, stop: null, trailing: "From 120 pips, 80 behind" },
  { n: "04", family: "updated", exit: "Classic trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "05", family: "updated", exit: "Fixed target and stop", target: 300, stop: 400, trailing: null },
  { n: "06", family: "updated", exit: "Fixed, larger target", target: 500, stop: 400, trailing: null },
  { n: "07", family: "best", exit: "Adapts to volatility", target: null, stop: null, trailing: "From 120 pips, 80 behind" },
  { n: "08", family: "best", exit: "Classic trailing stop", target: 300, stop: 400, trailing: "From 180 pips, 120 behind" },
  { n: "09", family: "best", exit: "Fixed target and stop", target: 300, stop: 400, trailing: null },
  { n: "10", family: "best", exit: "Fixed, larger target", target: 500, stop: 400, trailing: null },
];
export const defaultStrategy = "05";

/** The seven risk presets (User Guide, section 4): the robot trades 0.01 lot for every `step` dollars of balance. */
export const presets = [
  { name: "PROP", step: 3000, text: "For prop-firm challenges. Always one trade at a time." },
  { name: "Conservative", step: 2500, text: "Protecting the account comes first. This is the default." },
  { name: "Low", step: 1500, text: "Cautious growth." },
  { name: "Normal", step: 1000, text: "Balanced." },
  { name: "Moderate", step: 750, text: "Higher return, higher drawdown." },
  { name: "High", step: 500, text: "Only if you understand that this is very high risk." },
  { name: "Aggressive", step: 300, text: "Maximum risk. The whole deposit can be lost." },
];
export const defaultPreset = 1;

/** Simulated results of strategy 05, from the developer's own simulator. Never shown above live results, never on the home page. */
export const simulated = {
  label: "Simulated on past prices. Not real trading.",
  periods: [
    { years: "2016 to 2022", role: "The patterns were found and selected here", trades: 809, profitFactor: 1.59 },
    { years: "2023 to 2025", role: "Patterns frozen. Exits and the trend filter were compared here", trades: 365, profitFactor: 1.92 },
    { years: "2026", role: "Control year. Used for neither patterns nor initial thresholds", trades: 108, profitFactor: 1.77 },
  ],
  notes: [ // shown under "Test notes", closed by default
    "Gold rose strongly from 2023 to 2025, and buy trades produced almost all of this strategy's profit. Another market may give weaker results.",
    "The updated logic had two losing years in the simulation: 2018 and 2019.",
    "On 2023 to 2026 history, the original logic earned more, with a smaller drawdown. That is why it is still inside.",
    "Best Patterns Only was also selected on 2015 to 2025 results. For it, only 2026 is an independent test.",
  ],
};

export const timeline = [
  { date: "2023", title: "Most Wanted", text: "An early experiment that plugged ChatGPT into a trading robot. His conclusion: chatbots are not made for this." },
  { date: "April 2026", title: "First live test", text: "The algorithm behind My AI Gold starts running on a live account." },
  { date: "4 September 2026", title: "My AI Gold", text: "Released on MQL5." },
  { date: "29 October 2026", title: "The Invincible", text: "A second gold robot, with its own entry logic." },
  { date: "1 December 2026", title: "Unstoppable Portfolio", text: "Thirteen momentum strategies on eleven markets. No AI." },
  { date: "15 December 2026", title: "My AI Gold 3.0", text: "Ten strategies, seven risk presets, Drawdown Guard. The original logic stays inside, untouched." },
];

export const versions = [ // My AI Gold
  ["3.0", "15 December 2026", "Ten strategies in one menu, stricter entry model with a trend filter, fixed, trailing or adaptive exits, seven risk presets, Drawdown Guard, small-account protection."],
  ["1.91", "4 December 2026", "Weekday filter, forced close before news, rule for accounts shared with other robots, optional lot recovery (off by default)."],
  ["1.82", "21 October 2026", "Lot calculation fixes, manual limit on simultaneous trades, prop-firm preset, next lot size shown on the panel."],
  ["1.71", "9 October 2026", "Panel scales with the screen, adjustable Wednesday close before the triple swap."],
  ["1.62", "4 October 2026", "Information panel, Wednesday close, automatic GMT offset."],
];
```
