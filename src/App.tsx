import './App.css';


import { RouterProvider } from 'react-router';
import getRoutes from './Views/Basics/Routes/Routes';

function App() {

  return (
      <RouterProvider router={getRoutes()} />
  );
}

export default App;
