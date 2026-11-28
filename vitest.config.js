import { defineConfig } from 'vitest/config'

// Tests run in plain Node on the app's pure logic (programs, plans, migrations, texts); the
// build's own vite.config.js (React, PWA) isn't needed, so this file replaces it for `npm test`.
export default defineConfig({
  test: { include: ['test/**/*.test.js'], setupFiles: ['test/setup.js'] },
})
