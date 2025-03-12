import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router';
import RootLayout from '../RootLayout/RootLayout';
import SeqManager from '../../PatientManager/PatientManager';
import TestView from '../../../Tests/TestView';
import ProcessManager from '../../ProcessManager/ProcessManager';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {
  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route index path='SeqManager' element={<SeqManager />} />
          <Route path='ProcessManager' element={<ProcessManager />} />

          <Route path='test' element={<TestView />} />
        </Route>
      </Route>
    )
  );
}
