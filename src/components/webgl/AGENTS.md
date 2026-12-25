# src/components/webgl

WebGL below the first screen (wall, gold names) loads its renderer with a dynamic `import()` when it nears the viewport: it keeps the home bundle small.

Canvas resolution follows a pixel budget (`lib/pixels.ts`: 1.7 million pixels on phones, 3.5 million on computers, lowered when frames stay slow), never a fixed ratio cap: a capped ratio made phones soft.

The torch is one shared pointer (`eye/pointer.ts`), fed by the mouse and by `lib/beast/touch.ts` for the thumb: pointer events stop when a finger scrolls, touch events do not.

The eye's canvas has an alpha channel: while it dives (`dive` above 0) its pupil is transparent and shows the canvas under it, the client's `lib/beast/descent.ts` in the hero. At `dive` 0 it is opaque, everywhere. A scene that covers an eye pauses it through its `handle`.
