import { JSX } from '@emotion/react/jsx-runtime';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Outlet,
  Route,
} from 'react-router';
import PatientManagerRootLayout from '../../PatientManager/PatientManagerRootLayout/PatientManagerRootLayout';
import PatientOverviewMainView from '../../PatientManager/PatientTable/PatientOverviewMainView';
import loginView from '../LogIn/LoginMainView';
import RootLayout from '../RootLayout/RootLayout';
import { useSelector } from 'react-redux';
import { RootState } from '../../../Redux/ReduxStore';
import RequireAuth from '../LogIn/RequireAuth';

export default function getRoutes(): ReturnType<typeof createBrowserRouter> {

  const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)

  return createBrowserRouter(
    createRoutesFromElements(
      <Route>
        <Route path={routeInformations.loginView.path} element={<routeInformations.loginView.class />} />
        // This route checks if the user is logged in. If not, it redirects to the login page.
        <Route element={isLoggedIn ? <Outlet /> : <Navigate to={routeInformations.loginView.path} />}>
        
          <Route path='/' element={<Navigate to="/Overview" replace />} />
            <Route path='/*' element={<RootLayout />}>
              <Route path={routeInformations.patientTable.path} element={
                <RequireAuth>
                  <routeInformations.patientTable.class />
                </RequireAuth>
                } />
              <Route path={routeInformations.singlePatient.path} element={<routeInformations.singlePatient.class />} />
            </Route>
        </Route>
      </Route>

    )
  );
}



interface IRouteInformations{
  key: string
  name: string,
  path: string,
  element: JSX.Element,
  isNavlink: boolean
}

export function getRouteList() {
  let routeList: IRouteInformations[] = []
  Object.entries(routeInformations).map(([key, value])=> {
    routeList.push(
      {key: key, name: value.name, path: value.path, element: <value.class />, isNavlink: value.isNavLink}
    )
  })
  return routeList
}



export const routeInformations = {
  patientTable: {name: "Overview", path: "Overview", class: PatientOverviewMainView, isNavLink: true},
  singlePatient: {name: "Patient Detail", path: "PatientDetail", class: PatientManagerRootLayout, isNavLink: true},


  loginView: {name: "Login", path: "login", class: loginView, isNavLink: false},
  // patientManager: {name: "PatientManager", class: PatientManagerRootLayout},
}




