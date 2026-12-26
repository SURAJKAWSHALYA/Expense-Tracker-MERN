import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { hydrateApiBaseUrl } from './native/platform';
import { hydrateTokenStorage } from './native/tokenStorage';
import { initNetworkMonitor } from './native/offlineSync';

async function bootstrap() {
  await Promise.all([
    hydrateApiBaseUrl().catch(() => {}),
    hydrateTokenStorage().catch(() => {}),
    initNetworkMonitor().catch(() => {}),
  ]);

  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy'}>
        <AuthProvider>
          <ThemeProvider>
            <App />
          </ThemeProvider>
        </AuthProvider>
      </GoogleOAuthProvider>
    </React.StrictMode>,
  );
}

bootstrap();
