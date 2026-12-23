# src

Structure: scenes in `components/scenes/`, frame in `components/frame/`, WebGL in `components/webgl/` (raw WebGL2, no Three.js). One component per file, under 300 lines. Copy lives next to its component; every number comes from `content/facts.ts`.

`noUncheckedIndexedAccess` and `noPropertyAccessFromIndexSignature` are off in `tsconfig.json` for the client's files, kept byte for byte: `content/facts.ts` and `lib/beast/`.
