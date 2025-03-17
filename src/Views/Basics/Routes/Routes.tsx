import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router';
import RootLayout from '../RootLayout/RootLayout';
import TestView from '../../../Tests/TestView';
import ProcessManager from '../../PatientManager/ProcessManager/ProcessManager';
import { PatientTable } from '../../PatientManager/PatientTable/PatientTable';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {


  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route index path={routeInformations.patientTable.name} element={<routeInformations.patientTable.class />} />
          <Route path={routeInformations.processManager.name} element={<routeInformations.processManager.class />} />

          <Route path='test' element={<TestView />} />
        </Route>
      </Route>
    )
  );
}








export const routeInformations = {
  patientTable: {name: "Patients", class: PatientTable},
  processManager: {name: 'ProcessManager',class: ProcessManager,}
} 