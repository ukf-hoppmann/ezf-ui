import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router';
import RootLayout from '../RootLayout/RootLayout';
import TestView from '../../../Tests/TestView';
import ProcessManager from '../../PatientManager/ProcessManager/ProcessList';
import { PatientTable } from '../../PatientManager/PatientTable/PatientTable';
import PatientManagerRootLayout from '../../PatientManager/PatientManagerRootLayout/PatientManagerRootLayout';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {


  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route path={routeInformations.patientTable.name} element={<routeInformations.patientTable.class />} />
          {/* <Route path={routeInformations.processManager.name} element={<routeInformations.processManager.class />} /> */}
          <Route path={routeInformations.patientManager.name} element={<routeInformations.patientManager.class />} />

          <Route path='test' element={<TestView />} />
        </Route>
      </Route>
    )
  );
}








export const routeInformations = {
  patientTable: {name: "Patients", class: PatientTable},
  // singlePatient: {name: "PatInfo",}
  processManager: {name: 'ProcessManager',class: ProcessManager},
  patientManager: {name: "PatientManager", class: PatientManagerRootLayout},
} 