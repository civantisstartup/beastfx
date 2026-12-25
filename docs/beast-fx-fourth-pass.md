# Beast FX, fourth pass: sharp sentences, a heart you can hear, three claws that become the three beasts

The site is excellent. Everything this brief does not name stays exactly as it is. This pass corrects three things, all in the first minute of the home page:

1. **The five sentences of the fall are pixelated.** They are drawn inside the WebGL picture, which is then stretched to the size of the screen. They become real text, laid over the picture, as sharp as any other text of the page.
2. **Nobody hears the heart** of "It waits.", and the strike receives its final sound, a recording.
3. **The three claws do not become the three eyes.** Today they lie down, fade away, then another section with three closed eyes scrolls in from below. From now on each claw lies down, lands on one of the three beasts, and *is* its closed eye: gold for My AI Gold, ember for The Invincible, volt for Unstoppable. The section of the three beasts is already there, lying exactly over the last picture of the fall. Nothing scrolls in.

## How to work

**Six files are attached to this message**: this brief and five others.

| File | Goes to | What it is |
|---|---|---|
| `descent.ts` | `src/lib/beast/`, replaces the file of the same name | The same fall. The sentences are now HTML text, the claws lie down and become the eyes |
| `soundscape.ts` | `src/lib/beast/`, replaces the file of the same name | The same instrument with the same calls. A heart close to the ear, and the strike played from the recording |
| `strike.mp3` | `public/sounds/` | The strike, 2.9 seconds, 81 KB: three claws, a roar, a growl that calms down |
| `landing.ts` | `src/lib/beast/` | New. Tells the claws where the three closed eyes are, and tells the section when they have landed |
| `landing.css` | `src/lib/beast/`, imported where `languages.css` is imported | New. Lays the section of the three beasts over the end of the fall |

- The files are finished, and were tried on the published site itself: computer, tablet, phone. Strict TypeScript, no new dependency, safe on the server. **Copy the attachments themselves, byte for byte, without retyping them.** Do not rewrite, shorten, reformat or improve them. If a TypeScript or lint setting complains, silence it for that file, do not change its code.
- `strike.mp3` is the final recording. Do not convert, trim or compress it. It must answer at `/sounds/strike.mp3`, the way the fonts answer at `/fonts/`. If it has to live at another address, change the constant `STRIKE` at the top of `soundscape.ts`, and nothing else in that file.
- If one of the five files is missing from this message, stop and ask me for it.
- Read this whole file first, then do everything in one go: the three corrections meet in two components, the one that renders `.herofall` ("HeroFall" below) and the one that renders `.beasts` ("Beasts", and "Beast" for one of its cards). The names of variables in the code below are mine: keep yours. `cue` and `buzz` are your own helpers for sound and vibration.
- When new code replaces older code, delete the older code.
- At the end, check the "Done when" list on a 1440 × 900 screen and on a 390 × 844 phone, correct what fails, then tell me in French what changed.

---

## Part 1. HeroFall

### 1.1 One more element on the stage

An empty `div` right after the canvas of the eye, only while the scene runs, exactly like `.fall-city`. The scene writes its sentences in it and styles it by itself. The five `.fall-line` paragraphs stay as they are.

```tsx
{still ? null : <canvas ref={cityRef} className="fall-city" aria-hidden="true" />}
<Eye /* unchanged */ className="herofall-eye" />
{still ? null : <div ref={wordsRef} className="fall-words" />}
```

`still` is the condition you already use there: calm version, or no WebGL.

### 1.2 The landing, then the scene

In the effect of HeroFall, after the early return of the calm version and **before the pinned timeline is created** (it slides the section of the three beasts up, under the end of the pin, and the pin has to be measured after that):

```ts
import { createLanding } from "@/lib/beast/landing";

const landing = createLanding(document.querySelector<HTMLElement>(".beasts-track"), () =>
  cue((s) => [-0.7, 0, 0.7].forEach((pan, i) => window.setTimeout(() => s.lid(false, 0.45, pan), i * 110))));   // the three lids close, left to right
```

Where the scene is created, two more options:

```ts
d = createDescent(canvas, {                       // the canvas .fall-city, as today
  lines, style, on, tilt: () => touch.tilt,      // unchanged
  words: wordsRef.current,                        // new
  nests: landing?.nests,                          // new
});
```

### 1.3 The heart

`m.beat` used to be `true`. It is now a number that goes from 0 to 1 as the strike comes closer: the heart beats faster and harder. Pass it on.

```ts
const on = (m: DescentMoment) => cue((s) => {
  if ("line" in m) { if (m.line < 4) s.lid(true, 0.35); s.hush(m.line === 3); }     // unchanged
  else if ("beat" in m) { s.heartbeat(0, m.beat); buzz([12, 110, 8]); }             // was s.heartbeat(0)
  else if ("thunder" in m) s.thunder(m.thunder);                                    // unchanged
  else { s.hush(false); s.claws(); buzz([40, 60, 120]); }                           // unchanged: claws() now plays the recording
});
```

### 1.4 The timeline: one more screen, for the landing

Only three numbers change. One unit is still the same distance of scroll.

```ts
end: () => `+=${window.innerHeight * 8.6}`,                      // was 7.6

tl.to(fall, { p: 0, duration: 24, ease: "power2.in" }, 11)       // unchanged
  .to(fall, { p: 1, duration: 122 }, 36)                         // was 110
  .set({}, {}, 165);                                             // was 146
```

### 1.5 The tick, and the end

In the function that runs on `gsap.ticker`, right after `d?.set(fall.p)`:

```ts
landing?.set(inside && d ? d.born() : u > 160 ? 1 : 0);          // 0: only the claws. 1: only the three eyes
```

`u` is `tl.time()`, `inside` is what you already have there.

In the same function, in the branch that returns early while the language screen is open, next to the line that pauses the eye: `d?.setVisible(false);`

In the cleanup of the effect, next to `d?.destroy()`: `landing?.destroy();`

---

## Part 2. Beasts

### 2.1 The section goes into a track

The `id` leaves the section and goes to a small anchor, which marks the place where the three eyes are complete. "Meet the beasts" and every link to `#beasts` keep working, and arrive there. `.beasts-track` must stay the element that comes right after HeroFall in the page.

```tsx
import { useLanded, eyeInSight } from "@/lib/beast/landing";

const landed = useLanded(), anchor = useRef<HTMLSpanElement>(null);

return (
  <div className="beasts-track">
    <span id="beasts" ref={anchor} className="beasts-anchor" aria-hidden="true" />
    <section ref={section} className={/* unchanged */} aria-label={/* unchanged */}>
      {BEASTS.map((b, i) => (
        <Beast key={b.to} beast={b} index={i} landed={landed} calm={calm} open={(calm || landed) && open === i}
          onOpen={() => setOpen(i)} onClose={() => setOpen((v) => (v === i ? null : v))} />
      ))}
    </section>
  </div>
);
```

### 2.2 One card

While its claw is on its way, the eye waits slightly open, exactly as wide as the claw that is about to land on it. Once the three have landed, they close one after the other.

```tsx
import { WAKE } from "@/lib/beast/descent";

const WAKING = { open: WAKE, pupil: 0.04, power: 1.5 };           // next to your closed and open states, which do not change

const wasLanded = useRef(true);
useEffect(() => {
  if (calm) { /* unchanged */ return; }
  if (open && card.current) { /* unchanged: the sound of the lid */ }
  const first = landed && !wasLanded.current; wasLanded.current = landed;        // the claw has just become this eye
  const tween = gsap.to(state, {
    ...(open ? OPEN : landed ? REST : WAKING),
    duration: open ? 0.9 : first ? 1.1 : landed ? 0.6 : 0.2,
    delay: first && !open ? index * 0.11 : 0,
    ease: first && !open ? "power3.inOut" : lidEase,                              // lidEase: the ease you have there today
    overwrite: true,
  });
  return () => { tween.kill(); };
}, [state, open, calm, landed, index]);
```

`REST` stays `{ open: 0.03, pupil: 0.04, power: 1.25 }`, `OPEN` stays `{ open: 0.86, pupil: 0.13, power: 1 }`, and `cy` stays 0.16.

### 2.3 Touch screens

On screens without a mouse the scroll opens the eyes. The section now stays in place for a while, so both older methods (the ScrollTriggers of the tablets, the scroll listener of the phones) leave, together with the function that computed the index. One method replaces them, in the same effect and behind the same condition:

```ts
const cards = section.current!.querySelectorAll<HTMLElement>("[data-beast]");
const look = () => setOpen(anchor.current && eyeInSight(anchor.current, cards));
look(); window.addEventListener("scroll", look, { passive: true });
return () => window.removeEventListener("scroll", look);
// its dependencies: the ones it has today, plus `landed`
```

---

## Part 3. What must not move

- **The calm version** stays what it is: no landing, no `.fall-words`, no `data-fall` on `<html>`, the section of the three beasts comes after the five written sentences, its three eyes open. One old defect leaves it: on a computer the names "The Invincible" and "Unstoppable" were cut off there. `landing.css` corrects it.
- `.beasts-track` and its parents must never receive `overflow: hidden`, `overflow: auto`, a `transform` or a `filter`: its section is sticky.
- Every pinned section that follows starts where it started, to the pixel, relative to the end of the three beasts.

## Done when

**Sentences**
- [ ] On a Retina screen the letters of the five sentences are as clean as those of "It doesn't blink.", also when the browser is zoomed to 200 %. Their text can be found in the inspector inside `.fall-words`.
- [ ] In all eleven languages each sentence fits the screen, at 1440 × 900 and at 390 × 844.
- [ ] Changing the language in the middle of the fall brings the visitor back to the arrival, as today, with no sentence left over the eye. The next fall speaks the new language.

**Sounds**
- [ ] `/sounds/strike.mp3` answers 200, 82,701 bytes. With the sound on, the strike is heard on the exact frame where the claws appear, and nothing covers it.
- [ ] During "It waits." the heart is clearly heard on the speakers of a laptop and on a phone, faster and faster until the strike.

**Claws and eyes, computer**
- [ ] Scroll slowly from "Then it strikes.": the gold claw goes to the left, the ember claw to the middle, the volt claw to the right. They lie down, each one becomes a narrowed eye with its pupil, the scales appear around it, the lids close one after the other, then the three names rise. At no moment does a second set of eyes come from below.
- [ ] The three eyes stay closed for a moment, then the one under the mouse opens. From there, pointing at a card opens its eye, a click opens its page, the Tab key reaches the three cards.
- [ ] Scrolling back up plays the same thing backwards.
- [ ] "Meet the beasts" arrives exactly on the three eyes. Opening a robot page and coming back shows them at once, without playing the fall again.

**Claws and eyes, phone**
- [ ] The gold claw becomes the eye of My AI Gold, which opens. The two others leave towards the bottom. Scrolling on, The Invincible slides over it, then Unstoppable, each one opening in turn.

**Everywhere**
- [ ] No horizontal scroll, no error in the console, with the sound on and off, in the calm version and in the normal one.
- [ ] The build passes, and the older code named above is gone.

## For `AGENTS.md`

> The sentences of the fall are HTML text in `.fall-words`, never drawn in WebGL. The three claws of the fall become the eyes of `.beasts`: `landing.ts` measures the cards, `landing.css` lays the section over the last screens of the pin (8.6 screens, 165 units). If the resting eye of the cards changes (its `cy` or its size), update the constants at the top of `landing.ts`. `strike.mp3` is final and is played untouched.
