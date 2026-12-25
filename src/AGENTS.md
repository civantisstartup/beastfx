# src

Structure: scenes in `components/scenes/`, frame in `components/frame/`, WebGL in `components/webgl/` (raw WebGL2, no Three.js). One component per file, under 300 lines. Copy lives next to its component; every number comes from `content/facts.ts`.

`noUncheckedIndexedAccess` and `noPropertyAccessFromIndexSignature` are off in `tsconfig.json` for the client's files, kept byte for byte: `content/facts.ts` and `lib/beast/`.

## Languages (third pass)

- Keep the supplied language modules and dictionaries unchanged; only missing sentence keys may be added, because the client approved their translations.
- Load only the requested dictionary through `dictionary.functions.ts`; never import `languages.json` into browser-reachable code, so visitors receive one language.
- Language rewriting belongs to each router instance; keep routes and Links unprefixed, so server requests cannot share a visitor’s language.
- Translate displayed sentences and accessibility labels through the language provider; format amounts, figures and dates with its `f` tables, not Intl, to keep server and browser identical.
- Preserve robot, logic, brand, broker, market and research-paper names; English copy stays unchanged. Compose number-bearing sentences from exact dictionary keys and facts.
- Gate first-visit intros until `beast:enter`; rebuild measured text on language changes, update the fall with `setLines`, then refresh scroll measurements after fonts load.
- Keep one canonical per leaf page and all eleven languages in sitemap alternates, so each translated address is discoverable.

## The fall and the landing (fourth pass)

The sentences of the fall are HTML text in `.fall-words`, never drawn in WebGL. The three claws of the fall become the eyes of `.beasts`: `landing.ts` measures the cards, `landing.css` lays the section over the last screens of the pin (8.6 screens, 165 units). If the resting eye of the cards changes (its `cy` or its size), update the constants at the top of `landing.ts`. `strike.mp3` is final and is played untouched. `.beasts-track` and its parents never get `overflow: hidden`/`auto`, a `transform` or a `filter`: its section is sticky.
