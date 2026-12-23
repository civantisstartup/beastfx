# src/lib

Rules the owner cares about (counts, formats, trade geometry, risk levels) are pure functions here, or in a `*Model.ts` beside a WebGL renderer, and are tested in `src/test/`: scenes only stage them.

Optional audio is synthesized in `sound.ts` with Web Audio, not media files; create its audio context only after a user gesture to keep initial loading silent and light.

`src/lib/beast/` holds the client's finished modules, kept byte for byte: never edit, reformat or lint them (only the family name in `FONT` of `goldRenderer.ts` may follow the site's typeface). Silence a tool for that folder instead.
