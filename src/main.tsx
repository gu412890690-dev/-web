// Patch window.fetch to prevent "Cannot set property fetch of #<Window> which has only a getter" at runtime
try {
  const originalFetch = window.fetch;
  let activeFetch = originalFetch;
  Object.defineProperty(window, 'fetch', {
    get() {
      return activeFetch;
    },
    set(v) {
      activeFetch = v;
    },
    configurable: true,
    enumerable: true
  });
} catch (error) {
  console.warn("Failed to patch window.fetch", error);
}

import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
