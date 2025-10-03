import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register';
registerSW({
  immediate: true, // Registers the service worker immediately
});

createRoot(document.getElementById("root")!).render(<App />);
