# src/components/webgl

WebGL below the first screen (wall, metal titles) loads its renderer with a dynamic `import()` when it nears the viewport: it keeps the home bundle small.
