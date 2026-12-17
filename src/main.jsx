import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { trackPages } from './stats.js';

trackPages();

createRoot(document.getElementById('root')).render(<App />);

// Mode hors ligne et installation (sw.js, généré au build par vite.config.js).
// Pas en développement : un cache périmé y masquerait les modifications en cours.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
