import { Box } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.tsx';
import store from './Redux/ReduxStore.ts';
import './i18n.ts';



createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <Box aria-label="Main App Box">
        <App />
      </Box>
    </Provider>
  </StrictMode>,
)