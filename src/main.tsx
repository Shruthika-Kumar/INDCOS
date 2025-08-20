import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import api from '@/lib/api'
import './index.css'

// Attach auth token to axios if present
const token = localStorage.getItem('token');
if (token) {
  (api as any).defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

createRoot(document.getElementById("root")!).render(<App />);
