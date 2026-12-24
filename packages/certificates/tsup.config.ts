import { defineConfig } from 'tsup';

// Each module of the core is its own entry, so the add-ons can import
// `@plone-collective/certificates/blueprint/<module>` from the built files.
export default defineConfig({
  entry: ['src/index.ts', 'src/blueprint/*.ts', 'src/testing/fixtures.ts'],
  format: ['esm'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2022',
  outDir: 'dist',
});
