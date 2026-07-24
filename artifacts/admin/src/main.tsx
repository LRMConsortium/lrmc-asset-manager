import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Domain-based routing: lrmconsortium.africa is the public LRMC site,
// which lives at /lrmc/ in the shared deployment proxy.
// Redirect there instantly so users never see /lrmc/ in the address bar
// when coming from the public domain.
const { hostname, pathname } = window.location;
if (hostname === 'lrmconsortium.africa' && (pathname === '/' || pathname === '')) {
  window.location.replace('https://lrmconsortium.africa/lrmc/');
} else {
  createRoot(document.getElementById('root')!).render(<App />);
}
