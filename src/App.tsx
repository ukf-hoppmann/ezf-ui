import './App.css';

import { RootState } from './Redux/ReduxStore';

import { useSelector } from 'react-redux';
import { RouterProvider } from 'react-router';
import getRoutes from './Views/Basics/Routes/Routes';

function App() {
  const isLoggedIn = useSelector((state: RootState) => state.login.isLoggedIn)

  return (
      <RouterProvider router={getRoutes(isLoggedIn)} />
  );
}

export default App;
