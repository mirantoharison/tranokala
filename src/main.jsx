import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import { trackPages } from './stats.js';

trackPages();

createRoot(document.getElementById('root')).render(<App />);
