/**
 * The `RootLayout` component serves as the foundational layout for the application.
 * It includes a navigation bar, a dynamic content area for rendering child routes, and a footer section.
 * The component integrates with the Redux store to manage and dynamically apply the application's theme
 * based on the current color scheme.
 *
 * Features:
 * - Dynamically switches between light and dark themes using Material-UI's `ThemeProvider`.
 * - Utilizes `useRoutes` to render the appropriate child routes.
 * - Provides a `changeTheme` function to toggle the color scheme.
 * - Listens to changes in the Redux store's `colorTheme` state to update the theme in real-time.
 *
 * Dependencies:
 * - Redux for state management.
 * - Material-UI for theming and layout components.
 * - React Router for route management.
 *
 * @returns The primary layout structure of the application.
 */

import { useRoutes } from 'react-router';
import { Box, Stack, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../../../Redux/Styling/Theme';
import { useEffect, useState } from 'react';
import { setColorTheme, themeNames } from '../../../Redux/Styling/ThemeSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import NavigationBar from '../Routes/NavigationBar';
import { getRouteList } from '../Routes/Routes';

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
      <Stack
        sx={{width: '100%', backgroundColor: theme.palette.background.default, height: '100vh'}}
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


