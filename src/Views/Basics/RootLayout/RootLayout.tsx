/**
 * The RootLayout component provides the primary structure for the application.
 * It features a header with navigation links, a main content area for rendering child routes, and a footer.
 * The component dynamically applies the theme based on the current color scheme from the Redux store.
 */

import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { Box, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../Theme/Theme';
import { routeInformations } from '../Routes/Routes';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const layout = (isActive: boolean) => isActive ? styles.active : styles.navLinks;

  const colorScheme = useSelector((state: RootState) => state.theme.colorTheme)
  const [theme, setTheme] = useState(getTheme(colorScheme))
  
  useEffect(() => {
      setTheme(getTheme(colorScheme))
  }, [colorScheme])


  return (
    <ThemeProvider theme={theme}>
      {/* <Box > */}
        <header className={styles.header}>
          <nav>
            <Box>
              <NavLink
                to={routeInformations.patientTable.name}
                // className={styles.navLinks}
                className={({ isActive }) => layout(isActive)}
              >
                Patients
              </NavLink>

              <NavLink to={'test'} 
              // className={styles.navLinks}
              className={({ isActive }) => layout(isActive)}
              >
                TEST
              </NavLink>
            </Box>
          </nav>
        </header>

        <main className={styles.main}>
          <Outlet />
        </main>

        <footer>

        </footer>
      {/* </Box> */}
    </ThemeProvider>
  );
}
