import './App.css'

import { Provider } from 'react-redux';
import store from './Redux/ReduxStore';

import TestView from './TestView/TestView';

function App() {


  return (
    <Provider store={store}>
      <TestView>

      </TestView>
    </Provider>
  )

}



export default App
