import { defineConfig, type ViteUserConfig } from 'vitest/config';

const config: ViteUserConfig = defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    // Live tests hit staging; they run only with `npm run test:live`.
    exclude: ['test/live/**'],
  },
});

export default config;
