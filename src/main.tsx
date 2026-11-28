import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register offline service worker so all bundled assets & sql-wasm.wasm work in airplane mode
registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(<App />);
