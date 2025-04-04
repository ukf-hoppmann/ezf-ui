/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { Box, Stack, Switch, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../../../Redux/General/Theme';
import { useEffect, useState } from 'react';
import NavBar from '../Routes/NavigationBar';
import { setColorTheme, themeNames } from '../../../Redux/General/ThemeSlice';
import { useAppDispatch } from '../../../Redux/General/GetSelectors';
import { DarkMode, LightMode } from '@mui/icons-material';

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

  const bgColor = colorScheme == themeNames.Dark ? 'black' : 'white'


  const prepareSwitch = () => (
    <Stack spacing={0.5} direction='row' sx={{alignItems: 'center'}}>
      <LightMode />
        <Switch onChange={changeTheme} />
      <DarkMode />
    </Stack>
  )

  return (
    <ThemeProvider theme={theme}>
      <Box
        sx={{background: bgColor}}
      >
        <header className={styles.header}>
            <NavBar 
              colorThemeSwitch={prepareSwitch()}
            />

            
            
        </header>


        <main className={styles.main}>
          <Outlet />
        </main>



        <footer>
        </footer>

      </Box>
    </ThemeProvider>
  );
}


