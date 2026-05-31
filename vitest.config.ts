import { defineConfig } from 'vitest/config'

// Отдельный конфиг для тестов: тесты покрывают только чистое ядро model/ (TS, без .vue),
// поэтому vite-плагины (vue/pwa/ssl) здесь не нужны — это избегает конфликта типов плагинов.
export default defineConfig({
  test: {
    globals: true,
    environment: 'node', // ядро model/ чистое — браузерное окружение не нужно
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
  },
})
