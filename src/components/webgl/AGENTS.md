# src/components/webgl

WebGL below the first screen (wall, gold names) loads its renderer with a dynamic `import()` when it nears the viewport: it keeps the home bundle small.

Canvas resolution follows a pixel budget (`lib/pixels.ts`: 1.7 million pixels on phones, 3.5 million on computers, lowered when frames stay slow), never a fixed ratio cap: a capped ratio made phones soft.

The torch is one shared pointer (`eye/pointer.ts`), fed by the mouse and by `lib/beast/touch.ts` for the thumb: pointer events stop when a finger scrolls, touch events do not.
