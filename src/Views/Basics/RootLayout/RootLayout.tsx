/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { useRoutes } from 'react-router';
import { Box, Stack, Switch, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../../../Redux/Styling/Theme';
import { useEffect, useState } from 'react';
import { setColorTheme, themeNames } from '../../../Redux/Styling/ThemeSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { DarkMode, LightMode } from '@mui/icons-material';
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

  const ColorSwitch = () => (
    <Stack spacing={0.5} direction='row' sx={{alignItems: 'center'}}>
      <LightMode sx={{ color: theme.palette.text.primary }}/>
        <Switch onChange={changeTheme} />
      <DarkMode sx={{ color: theme.palette.text.primary }}/>
    </Stack>
  )

  return (
    <ThemeProvider theme={theme}>
      <Stack
        // sx={{bacgrouknd: bgColor}}
        sx={{width: '100%', backgroundColor: theme.palette.background.default, height: '100vh'}}
      >
        <NavigationBar 
            changeTheme={changeTheme}
            ColorSwitch={<ColorSwitch />}
        />

        <Box sx={{width: '100%', height: '100%', mt: 1}}>
          {content}
        </Box>

        {/* <header className={styles.header}>
            <NavigationBar 
              colorThemeSwitch={prepareSwitch()}
            />

            
            
        </header>


        <main className={styles.main}>⁄
          <Outlet />
        </main>



        <footer>
        </footer> */}

      </Stack>
    </ThemeProvider>
  );
}


