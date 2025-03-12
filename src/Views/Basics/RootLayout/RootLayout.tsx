/**
 * RootLayout component serves as the main layout for the application.
 * It includes a header with navigation links, a main content area, and a footer.
 * The theme is dynamically applied based on the current color scheme from the Redux store.
 */

import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { Box, ThemeProvider } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import { getTheme } from '../Theme/Theme';

export default function RootLayout() {
  const layout = (isActive: boolean) =>
    isActive ? styles.active : styles.navLinks;

  const colorScheme = useSelector((state: RootState) => state.theme.colorTheme)
  const theme = getTheme(colorScheme)
  




  return (
    <ThemeProvider theme={theme}>

      <Box >
        <header className={styles.header}>
          <nav>
            <Box>
              <NavLink
                to={'PatientManager'}
                className={({ isActive }) => layout(isActive)}
              >
                Patient Manager
              </NavLink>

              <NavLink to={'test'} className={({ isActive }) => layout(isActive)}>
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
      </Box>
    </ThemeProvider>
  );
}
