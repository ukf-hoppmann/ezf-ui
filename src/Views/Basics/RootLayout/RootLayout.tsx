/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { createTheme, Theme, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../Theme/Theme';
import { useEffect, useState } from 'react';
import NavBar from '../Routes/NavigationBar';
import { theme } from '../../../Redux/General/ThemeSlice';

export default function RootLayout() {

  // const colorScheme = useSelector((state: RootState) => state.theme.colorTheme)
  // const [theme, setTheme] = useState(getTheme(colorScheme))
  
  // useEffect(() => {
  //     setTheme(getTheme(colorScheme))
  // }, [colorScheme])

  return (
    <ThemeProvider theme={theme}>
        <header className={styles.header}>
            <NavBar />
        </header>


        <main className={styles.main}>
          <Outlet />
        </main>



        <footer>
        </footer>
    </ThemeProvider>
  );
}


