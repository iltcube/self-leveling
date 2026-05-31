import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

// host:true — доступ по LAN-IP (например, с телефона в той же сети).
export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: { enabled: true }, // SW работает и в dev — иначе не проверить на телефоне
      manifest: {
        name: 'Self-Leveling',
        short_name: 'Leveling',
        description: 'Прокачай себя — реальные привычки как RPG',
        lang: 'ru',
        theme_color: '#0b0b12',
        background_color: '#0b0b12',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,glb}'],
        // 3D-модель рыцаря ~15 МБ; по умолчанию Workbox не кэширует файлы >2 МБ,
        // поэтому поднимаем лимит, иначе персонаж не работает оффлайн.
        maximumFileSizeToCacheInBytes: 20 * 1024 * 1024,
      },
    }),
  ],
  server: { host: true },
})
