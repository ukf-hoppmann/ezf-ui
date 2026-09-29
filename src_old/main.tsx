import { Box } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import './i18n.ts';
import { RouterProvider } from 'react-router';
import { loadConfig } from './General/Config/Config.ts';



async function prepareApp() {

	await loadConfig()
	const { default: store } = await import("./Redux/ReduxStore.ts");
	const { default: getRoutes } = await import("./Views/Basics/Navigation/Routes.tsx"); 


	createRoot(document.getElementById("root")!).render(
		<StrictMode>
			<Provider store={store}>
				<Box aria-label="Main App Box">
					<RouterProvider router={getRoutes()} />
				</Box>
			</Provider>
		</StrictMode>,
	);
}


await prepareApp()