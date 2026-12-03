import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import './styles/variaveis.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/componentes.css';
import App from './App.jsx';
import { AutenticacaoProvider } from './contexts/AutenticacaoContexto';
import { AvisosProvider } from './contexts/AvisosContexto';

createRoot(document.getElementById('raiz')).render(
  <StrictMode>
    <BrowserRouter>
      <AvisosProvider>
        <AutenticacaoProvider>
          <App />
        </AutenticacaoProvider>
      </AvisosProvider>
    </BrowserRouter>
  </StrictMode>,
);
