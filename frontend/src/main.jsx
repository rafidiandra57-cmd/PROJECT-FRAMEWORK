import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import './index.css';
import App from './App.jsx';
import { CartProvider } from './context/CartContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CartProvider>
      <App />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1F2937',
            color: '#fff',
            borderRadius: '12px',
            padding: '12px 18px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#F97316', secondary: '#fff' },
          },
        }}
      />
    </CartProvider>
  </StrictMode>,
);
