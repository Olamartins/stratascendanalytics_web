import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-1234567890',
      PAYSTACK_SECRET_KEY: 'sk_test_dummy',
    },
  },
});
