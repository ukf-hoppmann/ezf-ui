import './App.css';

import { Provider } from 'react-redux';
import store from './Redux/ReduxStore';

import { RouterProvider } from 'react-router';
import getRoutes from './Views/Basics/Routes/Routes';

function App() {




  return (
    
    <Provider store={store}>
      <RouterProvider router={getRoutes()} />
    </Provider>
  );
}

export default App;
