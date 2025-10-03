import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' && componentTagger(),
    VitePWA({
      registerType: 'autoUpdate', // Automatically updates service worker
      manifest: {
        name: 'Eimi Buy Or Sell',          // Full app name
        short_name: 'Eimi Buy Or Sell',           // Short name for icons
        start_url: '/',                // Where the app starts
        display: 'standalone',         // Looks like a native app, no browser UI
        background_color: '#ffffff',   // Splash screen background
        theme_color: '#000000',        // Top bar color
        icons: [
          {
            src: '/web-app-manifest-192x192.png', // Small icon (used for home screen)
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/web-app-manifest-512x512.png', // Large icon
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any'
          }
        ]
      }
    })
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
