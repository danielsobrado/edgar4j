import { createRoot } from 'react-dom/client';
import App from './app/App';
import { AppearanceProvider } from './app/appearance/AppearanceProvider';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <AppearanceProvider>
    <App />
  </AppearanceProvider>,
);
