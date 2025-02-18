import './App.css';

import { Provider } from 'react-redux';
import store from './Redux/ReduxStore';

import {
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
} from 'react-router';
import SeqManager from './Views/SeqManager/SeqManager';
import TestView from './Tests/TestView';
import RootLayout from './Views/RootLayout';

function App() {


  const routes = createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route path='SeqManager' element={<SeqManager />} />
          <Route path='test' element={<TestView />} />
        </Route>
      </Route>
    )
  );

  return (
    <Provider store={store}>
      <RouterProvider router={routes} />
    </Provider>
  );
}

export default App;
