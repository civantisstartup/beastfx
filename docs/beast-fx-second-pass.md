# Beast FX, second pass: gold, candles, phone, sound, best results

The site you built is excellent. On a computer the immersion is exactly what I wanted, so it stays as it is. This pass changes five things and nothing else:

1. The big robot names become real gold.
2. The drawn charts become candlesticks.
3. The phone version becomes as immersive as the computer one.
4. The sound follows what happens on screen.
5. The account figures show the best of the record.

## How to work

**Six files are attached to this message**: this brief and five TypeScript modules.

| File | What it does |
|---|---|
| `goldRenderer.ts` | The robot names as solid letters of gold, in WebGL2 |
| `candles.ts` | Animated candlesticks, with the three series to draw |
| `rivers.ts` | Eleven markets that become one line |
| `touch.ts` | The thumb carries the light, the phone can lean, scroll speed |
| `soundscape.ts` | Every sound of the site, made with Web Audio |

- The modules are finished and tested: strict TypeScript, no dependency, safe to import on the server. **Copy the attachments themselves into `src/lib/beast/`, byte for byte, without retyping them.** Do not rewrite, shorten, reformat or improve them. If a TypeScript or lint setting of the project complains, silence it for that file, do not change its code. If one of the five is missing from this message, stop and ask me for it.
- Read this whole file first. Then do **one part per message**, in the order below. After each part, check its "Done when" list on a 1440 × 900 screen and on a 390 × 844 phone, correct what fails, then stop and tell me in French what changed and which part comes next.
- Keep everything this brief does not name: copy, structure, palette, typeface, the eye, the lens openings, the rules on performance figures in `AGENTS.md`. Update `AGENTS.md` where this brief replaces a rule: the pixel ratio cap of 1.5 is gone (part 3), and the figures no longer hide after 14 days (part 5).
- The class names used here (`.metal`, `.guard`, `.shot`, `.conv`, `.wall`, `.beasts`, `.hunt`, `.live`) are the ones I see in the published page. Use them to find the right component. These scenes also appear on the robot pages: change the shared component, not one copy.
- When a module replaces older code, delete the older code.
- The modules choose their layout when they are created. When the window crosses 768px (a phone that is turned, a window made narrow), destroy them and create them again with the other options.
- "Progress" always means the progress of the pinned scene, from 0 to 1. "Calm version" means the version for visitors who prefer reduced motion or switched motion off.

---

## Part 1. Real gold

Today the names look like an embossed drawing with a gradient. `goldRenderer.ts` casts them as solid letters with a real thickness: polished chamfers, a worked front face, a studio reflected in the metal, a lamp carried by the pointer, and a heavy lean on a spring.

```ts
const gold = createGoldRenderer(canvas, lines, { alloy, still, intro: true, tilt: () => touch.tilt }); // null without WebGL2
gold?.setVisible(false);  gold?.destroy();
```

Three robots, three alloys. This replaces the old gold, obsidian and chrome, also in `facts.ts`.

| Name | `alloy` | Computer | Phone (under 768px) |
|---|---|---|---|
| My AI Gold | `"yellow"`, brushed | `["MY AI GOLD"]`, ratio 7.2 | `["MY AI", "GOLD"]`, ratio 1.95 |
| The Invincible | `"rose"`, hammered | `["THE INVINCIBLE"]`, ratio 7.2 | `["THE", "INVINCIBLE"]`, ratio 2.9 |
| Unstoppable | `"white"`, frosted | `["UNSTOPPABLE"]`, ratio 7.2 | `["UNSTOP", "PABLE"]`, ratio 2.35 |

- Use it wherever the old metal title is used: the three title cards of the home page and the hero of each robot page.
- The canvas takes the full width of its column, with the `aspect-ratio` of the table. Put nothing on it: no CSS filter, no drop shadow, no blend mode, no box behind. The metal brings its own light.
- The name stays in the page as a real heading for search engines and screen readers. The canvas is `aria-hidden`.
- Import the module dynamically after the first paint. Create a title when it is about one screen away, call `setVisible(false)` when it leaves the screen, `destroy()` when the page changes.
- `FONT`, inside the file, must start with the family name the site loads, today `Archivo Variable`. Correct only that word if it changes. Safari ignores the width of a typeface inside a canvas, so the module finds the file in the `@font-face` rules of the page and makes its own copy at the right width: leave that part alone.
- Until part 3 is done, leave out `tilt`. The module follows the mouse and the thumb by itself.
- Calm version: `still: true`. If the function returns `null`, keep the text heading, filled with a gold gradient.

*Done when:* the reflections run along the chamfers as the mouse moves; the letters lean towards the mouse, go slightly too far and settle; the side walls show when they lean; the face shows brush lines, hammer marks or frost up close; no rectangle is visible around the metal; the name is readable even when the pointer is elsewhere.

---

## Part 2. Candlesticks

`candles.ts` draws rising candles as tubes of light and falling ones as unlit metal. The candle being built moves like a live price, with a point of light and a thin line looking ahead.

```ts
const c = createCandles(canvas, { series, world, x: [left, right], y: (value) => fraction, past, still, onClose });
c.set(0..1);  c.flare(0..1 or -1);  c.dark(0..1);  c.setVisible(bool);  c.destroy();
```

`x` and `y` are fractions of the canvas, which fills the whole stage. Phones use `halve(series)`: half as many candles, twice as wide. `onClose(index, up, pan)` is called each time a candle closes: leave it ready, it plays a sound in part 4.

### "Hit your limit, and it closes its eyes." (`.guard`)

```ts
{ series: phone ? halve(GUARD) : GUARD, world: "#f2b544", x: [0, 1], y: (v) => 0.80 - (v / 250) * (phone ? 0.46 : 0.52) }
```

- The candles replace the line. The dashed limit sits at 80% of the stage height, its label just under it.
- Progress .04 to .62: `c.set((progress - .04) / .58)`. The account climbs, turns, and the last candle closes exactly on the dashed line.
- Progress .62: the eye shuts, as it does now, in 420ms. During the same 420ms `c.dark()` goes from 0 to 1: the light leaves the candles from the last to the first. Going back up reopens the eye and lights them again.

### One shot (`.shot`)

```ts
{ series: phone ? halve(SHOT) : SHOT, world: "#ff5a2b", x: [0, 0.9], past: phone ? 3 : 6, y: (v) => 0.33 - (v / 130) * 0.19 }
```

- The entry is at 30% from the left and 33% from the top of the stage. The target is at 14%, the stop at 71%: the stop stays exactly twice as far as the target. The two zones and their labels stay in HTML, behind the canvas. The word "Entry" sits above the candles, to the left of the zones.
- .02 to .20: `c.set(k / 3)`, the candles before the entry, dimmer. .20 to .28: the price waits, the two zones open like lids.
- .28 to .70: `c.set(1/3 + k * 2/3)`. The price drops into the stop zone, holds, comes back.
- .70: the last candle closes on the target. The target zone lights up across the full width and `c.flare()` runs from 0 to 1.15 in 900ms, then -1: a wave of light travels back through the candles.
- The captions and the end of the scene do not change.

(`k` is the progress inside the step, from 0 to 1.)

### Eleven markets (`.conv`)

The eleven SVG lines with an animated blur are the heaviest thing on the site: without a fast graphics card the page freezes there. `rivers.ts` draws the same idea with light added to light, at 60 frames a second.

```ts
const computer = { count: 11, world: "#5b97ff", vertical: false, span: [0.09, 0.84], from: 0,     meet: 0.60, out: 0.68,  cross: 0.455 };
const phone    = { count: 11, world: "#5b97ff", vertical: true,  span: [0.065, 0.935], from: 0.165, meet: 0.47, out: 0.535, cross: 0.5 };
const r = createRivers(canvas, options);  r.set(0..1);  r.focus(index or -1);  r.setVisible(bool);  r.destroy();
```

- On a computer the composition is the one you made: names on the left, each on its own line, chart on the right. `lane(i, options)` gives the height of line `i` as a fraction of the stage. The chart frame: left 68%, right 3%, top 24%, height 43%.
- **On a phone it turns by 90 degrees.** The lines fall from the top, meet in the middle, and open the chart below them, full width. The names sit in two staggered rows at 10% and 13.2% of the height, 15.5px in the condensed title style, centred on `lane(i, options)` as a fraction of the width. Frame: left and right 4%, top 53.5%, height 23%. A soft veil, from transparent to Night, sits behind the caption.
- Progress .06 to .46: `r.set(k)`. The burst of light at the meeting point plays by itself. At .47 the frame opens. From .50 to .84 the thick zigzag inside it is replaced by candles: `series: HOUR` (the first 11 on a phone), `world: "#5b97ff"`, `x: [.03, .97]`, `y: (v) => .88 - ((v - 30) / 54) * .76`.
- Hovering a name, or touching it on a phone, calls `r.focus(i)`.

### For the charts of `.guard` and `.shot`

- Candles look like a real trade, and these are drawings. Add the word "Illustration." on the right, just under the lowest line of the chart (the dashed limit, or the stop), 13px, Dust.
- Leave alone the small drawn trade of "Pick how it hunts." and the month by month bars.

*Done when:* no line chart is left in these scenes; candles appear one by one while scrolling and disappear when scrolling back; the last gold candle touches the dashed line and the last ember candle touches the target line, to the pixel, on both screens; no `filter: blur` is left on anything that moves; the eleven markets never drop under 50 frames a second on a computer without a graphics card.

---

## Part 3. The phone

This is what I found on the published page at 390 × 844, and what to do about it.

1. **The light does not follow the finger.** The site listens to pointer events, and a browser cancels them as soon as a finger starts to scroll: two moves, then nothing. `touch.ts` listens to touch events, which keep coming. Call `startTouch()` once on the client, and feed the shared pointer state of the site from `touch.x`, `touch.y` and `touch.at` (CSS pixels, `performance.now()`). The eye, the scales and the gold then follow the thumb **during** the scroll. The light only wanders alone again 1.5 seconds after the thumb has left.
2. **The pictures are soft.** Every canvas is capped at a pixel ratio of 1.5, so a phone stretches 585 pixels over 1,170. Use a budget instead of a ratio: `Math.min(devicePixelRatio, Math.sqrt(budget / (width * height)))` in CSS pixels, with a budget of 1.7 million on phones and 3.5 million on computers. If frames take more than 22ms for a full second, lower it by steps of 20%, never under a ratio of 1. The new modules already manage their own size.
3. **The eye is small.** Held upright, both corners are visible and it floats. In the home hero the iris is as wide as the screen, both corners are out of the frame, the lids fill the top and the bottom, and the headline sits in the lower third. On the robot pages the iris takes 70% of the width.
4. **Three eyes share one screen.** Give each beast its own full screen, stacked as sticky panels. Only the one on screen is alive. It opens when its panel reaches the middle, looks at the thumb, and its pupil tightens while the thumb is down.
5. **Scenes go by too fast.** They are 70% as long as on a computer, so one flick jumps over a sentence. Give them the same length as on a computer. And play sentences on the clock: crossing a mark starts the lens opening, and the sentence stays at least 700ms before the next one replaces it. The scroll drives the camera and the charts, never the time to read.
6. **Half of the screen is empty.** The charts live in the upper half and the caption is far below. The percentages of part 2 fill the upright screen. Captions sit 34px above the bottom safe area, close to the action. No pinned scene starts on an empty black screen.
7. **The browser bars break the frame.** Stages use `svh` only, so when the address bar folds away the picture stops short. Stages and canvases are `100lvh` high, every text stays inside a `100svh` box, the viewport has `viewport-fit=cover`, and edges use `env(safe-area-inset-*)`. Keep `ScrollTrigger.config({ ignoreMobileResize: true })`.
8. **"Pick how it hunts." changes something you cannot see.** The drawing is far below the slits. On phones the order is: title, slits, drawn trade, texts.
9. **"Your turn to watch." too.** On phones the slits come first, then the figures, then the bars.
10. **The scroll has no weight.** `touch.speed` goes from 0 to 1 and falls back by itself. Let the pupil widen with it and tighten again when the scroll stops, and let the particles stretch with it. The eye itself never blinks.
11. **Nothing reacts to the way the phone is held.** `allowTilt()` asks for the motion sensor. Call it only inside the tap on the sound button (part 4), never on load. Once allowed, `touch.tilt` moves the reflections of the gold (`tilt: () => touch.tilt`) and the gaze of the eye. Everything works without it.
12. **Three moments can be felt**, on Android only: `buzz(60)` when the limit is reached, `buzz([30, 50, 140])` when the target is touched, `buzz([20, 30, 90])` when the markets meet. Nothing depends on them.

Never slow, block or hijack the native scroll of a phone: no `preventDefault` on touch, no snap that fights the thumb. At any moment, a phone draws one eye and one gold name at most: everything else in WebGL is paused or gone.

*Done when, on a real phone:* the light stays under the thumb during a whole scroll; the scales and the skin are sharp; the iris fills the first screen; each beast has its own screen; no sentence can be skipped with one flick; no strip of another section shows when the address bar folds; a tap on a slit always changes something visible; the page does not get hot after two minutes. On a computer nothing has changed except the sharpness.

---

## Part 4. Sound

`soundscape.ts` replaces the current sound code. One room, one key, four materials: skin, breath, heart, metal. Sound is off until the visitor asks for it.

```ts
sound.toggle();                                   // only from a click or a tap
sound.isOn();  sound.subscribe(fn);               // for the button
sound.play((s) => s.taken());                     // plays, or does nothing when the sound is off
sound.heart(3);  sound.heart(null);               // 0 calm to 6 racing, null stops it
```

**The button.** It keeps its little line, flat when off, a wave when on. On phones its word is hidden today, so nobody knows what the line is: show "Sound" next to it. On the robot pages the bar with the price takes the place of the header: put the button there too, without its word, and write "Unstoppable" instead of a name cut in the middle.

**The invitation.** In the hero, next to "Meet the beasts", add one quiet text button: "Better with sound". It switches the sound on. It leaves once used, or when the first scene is over. Remember the choice in this browser: if the sound was on during the last visit, start it again at the first tap or click anywhere. Both buttons also call `allowTilt()`.

**One picture to add.** Today the 713 scales are already there when their scene starts. Make them fall into place: from left to right in 1.55 seconds, the column at `x` (0 to 1) landing at `1.55 * x ** 0.72` seconds, each scale growing from nothing with a slight overshoot and catching the light for a quarter of a second as it lands. It plays on the clock, once, when the scene reaches the top of the screen.

**The score.** `pan` goes from -1 (left) to 1 (right).

| Where | When | Play |
|---|---|---|
| Whole site | The section in the middle of the screen belongs to a robot | `s.world("gold")`, `"ember"`, `"volt"`, else `"night"` |
| Whole site | Every frame while scrolling | `s.wind(touch.speed)` |
| Whole site | A button, a link or an answer is pressed. Never on hover | `s.tick(pan)` |
| Whole site | A page closes, then the next one opens | `s.lid(false, .8)`, `s.lid(true, .8)` |
| Hero | The eye opens | `s.lid(true, 1)` |
| The fall | "It waits." | `s.hush(true)`, then `s.heartbeat(0)` every 1.15s while the sentence is on screen |
| The fall | "Then it strikes." | `s.hush(false)` and `s.strike(1)`, on the frame where the candles light up |
| Three beasts | An eye opens | `s.lid(true, .7, pan)` |
| Gold names | The light moves over the letters | `s.glint(pan, speed)`, speed from 0 to 1 |
| Scales | **They fall into place** | `s.scales.settle(1)`, on the first frame of the picture described above. The last scale lands on a low thump |
| Scales | The line of light enters a row | `s.scales.read(row, pan)` |
| Scales | One opens | `s.scales.match(pan)` |
| Scales | 713 become 141, then 102 | `s.scales.sink(80)`, `s.scales.sink(30)` |
| Five gates | A gate opens, a spark dies, one gets through | `s.lid(true, .3, pan)`, `s.candle(false, 0)`, `s.scales.match(0)` |
| Risk dial | The section is on screen, then leaves | `sound.heart(level)` from 0 to 6, `sound.heart(null)` |
| Every slit picker | One opens | `s.lid(true, .35, pan)` |
| The limit | A candle closes | `s.candle(up, series[index][3] / 250, pan)` |
| The limit | **The limit is touched** | `s.limit()`. The site is then heard from behind the lid for two seconds, and comes back by itself |
| One shot | The zones open | `s.lid(true, .55, .3)` |
| One shot | A candle closes | `s.candle(up, (series[index][3] + 100) / 240, pan)` |
| One shot | Progress .54 to .70 | `s.tension(k)`. Call `s.tension(0)` when the scene leaves the screen |
| One shot | **The target is touched** | `s.taken()`. All stops for a tenth of a second, then the only major chord of the site |
| One shot | "Then it waits." | `s.lid(false, 1)` |
| Eleven markets | The lines come together, progress .06 to .46 | `s.converge(k)`, with the same `k` as `r.set(k)`. **When it reaches 1 the eleven voices are one chord and the hit plays by itself.** Call `s.converge(0)` when the scene leaves the screen |
| Eleven markets | A candle closes in the frame | `s.candle(up, .5, .5)` |
| Live accounts | A month rises | `s.bar(height, up, pan)`, 70ms apart, at the same time as the bars |

- Call them from the same place as the picture, on the same frame. A sound that arrives late is worse than none.
- Play a moment once each time it is crossed downwards. Going back up only plays the lids.
- The module already prevents two big moments from overlapping, limits fast repeats, unplugs unused instruments and pauses when the tab is hidden. Do not add another limiter.
- The calm version has the button too, but keeps only `world`, `tick` and `lid`.

*Done when:* nothing plays before a tap; the thump falls with the last scale, the chord with the target, the hit with the meeting of the eleven lines; scrolling very fast through the whole page never becomes noise; one tap on "Sound" silences everything within half a second; on an iPhone the sound works after one tap and comes back after switching apps.

---

## Part 5. The best of the record

The account figures stay fixed and dated. No live data: no server route, no database, no widget. The home page and the robot pages now show the strongest account of each robot with its best figures, and all nine accounts stay on `/live`.

**Choose.** Add this to `facts.ts`, where it replaces the map of featured accounts. `MONTHS` is the list of month names already in that file.

```ts
/** The account that stands for a robot, or for the whole site: the highest growth among those whose drawdown stayed under 50%. */
export const strongest = (robot?: Account["robot"]) =>
  accounts.filter((a) => a.trades > 0 && a.drawdown < 50 && (!robot || a.robot === robot)).reduce((x, y) => (y.growth > x.growth ? y : x));
export function bestMonthOf(a: Account) {
  const i = a.months.indexOf(Math.max(...a.months)), k = +a.first.slice(5) - 1 + i;
  return { value: a.months[i], name: `${MONTHS[k % 12]} ${+a.first.slice(0, 4) + Math.floor(k / 12)}` };
}
export const winningMonthsOf = (a: Account) => a.months.filter((v) => v > 0).length;
export const winRatioOf = (a: Account) => Math.round((a.avgWin / -a.avgLoss) * 10) / 10;
```

With the figures now in the file, it gives exactly this:

| Robot | Account | Growth | Max drawdown | Best month | Fourth figure | Winning months |
|---|---|---|---|---|---|---|
| My AI Gold | 2397617, High risk, Vantage | +41.75% | 32.6% | +54.05%, October 2026 | Trades won: 75%, 40 of 53 | 3 out of 4 |
| The Invincible | 2396871, High risk, Weltrade | +173.93% | 41.6% | +72.09%, August 2026 | Trades won: 83%, 103 of 124 | 6 out of 7 |
| Unstoppable Portfolio | 2385993, Fusion Markets | +55.55% | 15.4% | +25.97%, September 2026 | Average win: 1.5 times the average loss | 4 out of 5 |

**Show.** In "Your turn to watch." (`.live`):

- Home page: three slits instead of nine, one for each robot, in its colour, with its name under it. The section opens on `strongest()`, The Invincible today. Robot pages: only the account of that robot, without a picker.
- The first two figures do not move: "Growth since June 2026" and "Max drawdown", side by side, same size. The next two become "Best month", with the month in small under the number, and "Trades won", with "103 of 124" in small under the percentage. For Unstoppable Portfolio the fourth is "Average win", "1.5 times the average loss".
- The small line under them: "124 trades, started with $300. Read on MQL5 on 22 December 2026.", then the link "Open the live account". The note of the account stays before it when there is one.
- Under the bars: "Month by month, in %. 6 winning months out of 7." Every month stays in the bars, the losing ones too, unlit as now.
- The sentence under the title of the home page becomes: "The strongest live account of each robot, recorded by MQL5, trade by trade. All nine are on the record." Its last sentence is a link to `/live`. On the robot pages, put that same link under the figures.

**On `/live`**, the nine accounts keep all their figures and all their months. Until the visitor touches "Sort by", the strongest account of each robot comes first, then the others by age.

**Remove** the button "Load live data from MQL5", the widget and the `widget` codes in `facts.ts`. On the privacy page, the paragraph "Live data from MQL5" becomes: "Links to MQL5. This site loads nothing from MQL5. Its links open the MQL5 website, which has its own rules."

**The figures no longer hide after 14 days.** They are a dated record: the date and the link to the account always stay with them.

**Later updates.** When I send you a screenshot of an account page, update that account in `facts.ts`: growth, max drawdown, trades, trades won, average win and loss, balance, equity, months, and the reading date, which becomes a field of each account. The strongest account, the best month and the winning months follow by themselves. Copy the numbers as they are: never round up, never leave out a month.

*Done when:* the home page opens on +173.93% with 41.6% beside it at the same size; `/my-ai-gold` shows +41.75% and 32.6%, `/unstoppable-portfolio` +55.55% and 15.4%; `/live` still lists nine accounts; nothing on the site sends a request to mql5.com; with the clock of the computer set to 1 March 2027, the figures are still there, with their date.

---

## At the end

Walk through the home page and the three robot pages on both screen sizes, with the sound on, then in the calm version. No error in the console. Then tell me in French, in a short list: what you changed, what you replaced, and anything in this brief you could not do.
