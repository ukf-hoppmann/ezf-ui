import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router';
import RootLayout from '../RootLayout/RootLayout';
import TestView from '../../../Tests/TestView';
import PatientManager from '../../PatientManager/PatientManager';
import ProcessManager from '../../PatientManager/ProcessManager/ProcessManager';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {
  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route index path='PatientManager' element={<PatientManager />} />
          <Route path='ProcessManager' element={<ProcessManager />} />

          <Route path='test' element={<TestView />} />
        </Route>
      </Route>
    )
  );
}

