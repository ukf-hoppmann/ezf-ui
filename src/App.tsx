import './App.css';

import { Provider } from 'react-redux';
import store from './Redux/ReduxStore';

import { RouterProvider } from 'react-router';
import getRoutes from './Views/Basics/Routes/Routes';
import { ThemeProvider } from '@emotion/react';
import { createTheme, useMediaQuery } from '@mui/material';
import React from 'react';

function App() {


  return (
    <Provider store={store}>
      {/* <ThemeProvider theme={{theme}}> */}
        <RouterProvider router={getRoutes()} />
      {/* </ThemeProvider> */}
    </Provider>
  );
}

export default App;
