import './App.css';


import { RouterProvider } from "react-router";
import getRoutes from './Views/Basics/Navigation/Routes';

function App() {

  return (
      <RouterProvider 
        router={getRoutes()}
      />
  );
}

export default App;
