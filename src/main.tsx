import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { Provider } from 'react-redux';
import store from './Redux/ReduxStore.ts';
import { Box } from '@mui/material';



createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <Box sx={{width: '100%', height: '100vh'}}>
        <App />
      </Box>
    </Provider>
  </StrictMode>,
)