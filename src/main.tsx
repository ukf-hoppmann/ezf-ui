import { Box } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './Redux/ReduxStore.ts';
import './i18n.ts';
import { RouterProvider } from 'react-router';
import getRoutes from './Views/Basics/Navigation/Routes.tsx';
import { loadConfig } from './General/Config/Config.ts';



loadConfig().then(() => {
	createRoot(document.getElementById("root")!).render(
		<StrictMode>
			<Provider store={store}>
				<Box aria-label="Main App Box">
					<RouterProvider router={getRoutes()} />
				</Box>
			</Provider>
		</StrictMode>,
	);
});