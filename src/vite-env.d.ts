/// <reference types="vite/client" />


// Tell TypeScript about the virtual module from vite-plugin-pwa
declare module 'virtual:pwa-register' {
  export interface RegisterSWOptions {
    immediate?: boolean;            // If true, registers SW immediately on page load
    onNeedRefresh?: () => void;     // Callback when a new SW is waiting to activate
    onOfflineReady?: () => void;    // Callback when the app is ready to work offline
  }

  export function registerSW(options?: RegisterSWOptions): () => void;
}
