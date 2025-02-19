import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';
import { Box } from '@mui/material';

export default function RootLayout() {
  const layout = (isActive: boolean) =>
    isActive ? styles.active : styles.navLinks;

  return (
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
  );
}
