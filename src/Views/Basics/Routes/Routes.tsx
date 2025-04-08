import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from 'react-router';
import RootLayout from '../RootLayout/RootLayout';
import { PatientTable } from '../../PatientManager/PatientTable/PatientTable';
import PatientManagerRootLayout from '../../PatientManager/PatientManagerRootLayout/PatientManagerRootLayout';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {


  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path='/' element={<RootLayout />}>
          <Route path={routeInformations.patientTable.name} element={<routeInformations.patientTable.class />} />
          <Route path={routeInformations.singlePatient.name} element={<routeInformations.singlePatient.class />}>
            {/* <Route path={routeInformations.patientManager.name} element={<routeInformations.patientManager.class />} /> */}
          
          </Route>

        </Route>
      </Route>
    )
  );
}








export const routeInformations = {
  patientTable: {name: "Overview", class: PatientTable},
  singlePatient: {name: "Patient Detail", class: PatientManagerRootLayout},
  // processManager: {name: 'ProcessManager',class: ProcessManager},
  // patientManager: {name: "PatientManager", class: PatientManagerRootLayout},
} 