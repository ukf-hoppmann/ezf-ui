/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { useRoutes } from 'react-router';
import { Box, Stack, createTheme, CssBaseline, Theme, ThemeProvider, useColorScheme, useMediaQuery } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { useEffect, useState } from 'react';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import NavigationBar from '../Routes/NavigationBar';
import { getRouteList } from '../Routes/Routes';
import {theme} from '../../../Redux/Styling/Theme';

export default function RootLayout() {

  const content = useRoutes(getRouteList())


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack
        sx={{width: '100%', height: '100%'}}
      >
        <NavigationBar />

        <Box sx={{width: '100%', height: '100%', mt: 1}}>
          {content}
        </Box>

        <Box>
          {/* <Footer /> */}
        </Box>

      </Stack>
    </ThemeProvider>
  );
}


