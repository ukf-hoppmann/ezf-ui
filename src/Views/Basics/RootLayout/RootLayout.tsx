import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { Box, createTheme, ThemeProvider, useMediaQuery } from '@mui/material';
import React from 'react';

export default function RootLayout() {
  const layout = (isActive: boolean) =>
    isActive ? styles.active : styles.navLinks;



  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)') || false;

  const theme = React.useMemo(
    () =>
      createTheme({
        palette: {
          mode: prefersDarkMode ? 'dark' : 'light',
        },
      }),
    [prefersDarkMode],
  );



  return (
    <ThemeProvider theme={theme}>

      <Box >
        <header className={styles.header}>
          <nav>
            <Box>
              <NavLink
                to={'SeqManager'}
                className={({ isActive }) => layout(isActive)}
              >
                SeqManager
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
