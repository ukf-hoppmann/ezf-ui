import { JSX } from '@emotion/react/jsx-runtime';
import {
  createBrowserRouter,
  Navigate,
  RouteObject
} from 'react-router';
import PatientManagerRootLayout from '../../PatientManager/PatientDetail/PatientDetailRootLayout/PatientManagerRootLayout';
import PatientOverviewMainView from '../../PatientManager/PatientOverview/PatientOverviewMainView';
import LoginCallback from '../LogIn/LoginCallback';
import loginView from '../LogIn/LoginMainView';
import RequireAuth from '../LogIn/RequireAuth';
import RootLayout from '../RootLayout/RootLayout';
import FormularBuilderMainView from '../../ProcessBuilder/ProcessBuilderMainView';


export default function getRoutes(): ReturnType<typeof createBrowserRouter> {
    const routes: RouteObject[] = [
      
      // Redirects empty route to overview
      {
        path: "/",
        element: <Navigate to={"/" + routeInformations.patientTable.path} replace />,
      },

      // Main route
      {
        path: "/*",
        element: <RootLayout />,
        children: [

          // patient table/overview
          {
            path: routeInformations.patientTable.path,
            element: (
              <RequireAuth child={routeInformations.patientTable.class}/>
            ),
          },

          // Single patient root 
          {
          
          },
          // single patient
          {
            path: `${routeInformations.singlePatient.path}/:piz?`,
            element: (
              <RequireAuth child={routeInformations.singlePatient.class}/>
            ),
            // loader: PatientDataLoader
          },

          // Process builder
          {
            path: routeInformations.processBuilder.path,
            element: (
              <RequireAuth child={routeInformations.processBuilder.class}/>
            ),
          },


          
          // Login route
          {
            path: routeInformations.loginView.path,
            element: <routeInformations.loginView.class />,
          },
          // Login callback route
          {
            path: routeInformations.loginCallback.path,
            element: <routeInformations.loginCallback.class />,
          },


        ],
      },
    ];

    return createBrowserRouter(routes)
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
  processBuilder: {name: "Builder", path: "ProcessBuilder", class: FormularBuilderMainView, isNavLink: true},


  // login based routes
  loginView: {name: "Login", path: "login", class: loginView, isNavLink: false},
  loginCallback: {name: "Login Callback", path: "loginCallback", class: LoginCallback, isNavLink: false},
}




