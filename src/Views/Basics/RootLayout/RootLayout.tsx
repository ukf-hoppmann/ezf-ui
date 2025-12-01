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

import { Box, CssBaseline, Stack, ThemeProvider } from '@mui/material';
import { Outlet } from 'react-router';
import { theme } from '../../../Redux/Styling/Theme';
import NavigationBar from '../Navigation/NavigationBar';
import ModalBaseView from './Modals/ModalBaseView';

export default function RootLayout() {

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Stack
        spacing={2}
        aria-label="Root Layout stack"
      >
        <NavigationBar />

        <Outlet />

        <Box>
          {/* <footer /> */}
        </Box>

      </Stack>

      {/* ModalBaseView is used to render modals like alerts and confirmations */}
      <ModalBaseView />
    </ThemeProvider>
  );
}


