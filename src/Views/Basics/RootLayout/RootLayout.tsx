import { NavLink, Outlet } from 'react-router';
import styles from './RootLayout.module.css';

export default function RootLayout() {
  const layout = (isActive: boolean) =>
    isActive ? styles.active : styles.navLinks;

  
  return (
    <header className={styles.header}>
      <nav>
        <NavLink
          to={'SeqManager'}
          className={({ isActive }) => layout(isActive)}>SeqManager</NavLink>

        <NavLink to={'test'} className={({ isActive }) => layout(isActive)}>TEST</NavLink>
      </nav>
      <main>
        <Outlet />
      </main>
    </header>
  );
}
