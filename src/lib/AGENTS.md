# src/lib

Rules the owner cares about (counts, formats, trade geometry, risk levels) are pure functions here, or in a `*Model.ts` beside a WebGL renderer, and are tested in `src/test/`: scenes only stage them.

Every sound comes from the client's `beast/soundscape.ts`, reached through `score.ts` (`play` for the full score, `playAlways` for the three cues the calm version keeps: world, tick, lid): no media file except the client's final `public/sounds/strike.mp3`, no second limiter, and the audio context is created only inside a click or a tap. A cue is called on the same frame as its picture; a moment plays when crossed going down (`marks`), going back up only lids play.

`src/lib/beast/` holds the client's finished modules, kept byte for byte: never edit, reformat or lint them (only the family name in `FONT` of `goldRenderer.ts` may follow the site's typeface). Silence a tool for that folder instead.
