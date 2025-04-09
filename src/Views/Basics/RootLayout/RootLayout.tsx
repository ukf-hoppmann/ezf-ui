/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { useRoutes } from 'react-router';
import { Box, Stack, createTheme, CssBaseline, Theme, ThemeProvider, useColorScheme, useMediaQuery } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../../../Redux/Styling/Theme';
import { useEffect, useState } from 'react';
import { setColorTheme, themeNames } from '../../../Redux/Styling/ThemeSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import NavigationBar from '../Routes/NavigationBar';
import { getRouteList } from '../Routes/Routes';
import {theme} from '../Theme/Theme';

export default function RootLayout() {

  const dispatch = useAppDispatch()
  const colorScheme = useSelector((state: RootState) => state.theme.colorTheme)
  const [theme, setTheme] = useState(getTheme(colorScheme))
  
  const changeTheme = () => {
    (colorScheme == themeNames.Dark) ? dispatch(setColorTheme(themeNames.Light)) : dispatch(setColorTheme(themeNames.Dark))

  }

  useEffect(() => {
      setTheme(getTheme(colorScheme))
  }, [colorScheme])

  const content = useRoutes(getRouteList())


  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack
        sx={{width: '100%', backgroundColor: theme.palette.background.default, height: '100%'}}
      >
        <NavigationBar 
            changeTheme={changeTheme}
        />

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


