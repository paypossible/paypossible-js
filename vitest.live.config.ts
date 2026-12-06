import { defineConfig, type ViteUserConfig } from 'vitest/config';

/** Live smoke tests against staging: `npm run test:live`. Never part of `npm test`. */
const config: ViteUserConfig = defineConfig({
  test: {
    include: ['test/live/**/*.live.test.ts'],
    testTimeout: 60_000,
    // One login at a time keeps well clear of rate limits and the lockout.
    fileParallelism: false,
  },
});

export default config;
