import { JSX } from '@emotion/react/jsx-runtime';
import {
  createBrowserRouter,
  Navigate,
  RouteObject
} from 'react-router';
import OverviewMainView from '../../PatientManager/Overview/OverViewRootLayout/OverviewRootLayout';
import LoginCallback from '../LogIn/LoginCallback';
import loginView from '../LogIn/LoginMainView';
import RequireAuth from '../LogIn/RequireAuth';
import RootLayout from '../RootLayout/RootLayout';
import DetailViewRootLayout from '../../PatientManager/DetailView/DetailViewRootLayout/DetailViewRootLayout';
import ProcessBuilderMainView from '../../ProcessBuilder/ProcessBuilderMainView';


export default function getRoutes(): ReturnType<typeof createBrowserRouter> {
    const routes: RouteObject[] = [
      
      // Redirects empty route to overview
      {
        path: "/",
        element: <Navigate to={"/" + routeInformations.overview.path} replace />,
      },

      // Main route
      {
        path: "/*",
        element: <RootLayout />,
        children: [

          // patient table/overview
          {
            path: `${routeInformations.overview.path}/:newPatient?/:firstName?/:lastName?:piz?/:sex?:dob?`,
            element: (
              <RequireAuth child={routeInformations.overview.element}/>
            ),
          },

          // single patient
          {
            path: `${routeInformations.singlePatient.path}/:piz?`,
            element: (
              <RequireAuth child={routeInformations.singlePatient.element}/>
            ),
            // loader: PatientDataLoader
          },

          // Process builder
          {
            path: routeInformations.processBuilder.path,
            element: (
              <RequireAuth child={routeInformations.processBuilder.disabled ? () => <></> : routeInformations.processBuilder.element }/>
            ),
          },


          
          // Login route
          {
            path: routeInformations.loginView.path,
            element: <routeInformations.loginView.element />,
          },
          // Login callback route
          {
            path: `${routeInformations.loginCallback.path}`,
            element: <routeInformations.loginCallback.element />,
          },


        ],
      },
    ];

    return createBrowserRouter(routes)
}




interface IRouteInformations {
  [key: string]: IRouteInformation;
}
interface IRouteInformation{
  // key?: string
  name: string,
  path: string,
  element: () => JSX.Element,
  isNavlink: boolean,
  disabled: boolean
}

export function getRouteList() {
  let routeList: IRouteInformation[] = []
  Object.entries(routeInformations).map(([key, value])=> {
    routeList.push(
      {name: value.name, path: value.path, element: value.element, isNavlink: value.isNavlink, disabled: value.disabled}
    )
  })
  return routeList
}




export const routeInformations: IRouteInformations  = {
  // overview: {name: "Overview", path: "Overview", class: PatientOverviewMainView, isNavLink: true},
  overview: {
    name: "Overview", path: "Overview", element: OverviewMainView, isNavlink: true, disabled: false,
  },
  singlePatient: {name: "Details", path: "Details", element: DetailViewRootLayout, isNavlink: true, disabled: false},
  processBuilder: {name: "Builder", path: "ProcessBuilder", element: ProcessBuilderMainView, isNavlink: true, disabled: true},


  // login based routes
  loginView: {name: "Login", path: "login", element: loginView, isNavlink: false, disabled: false},
  loginCallback: {name: "Login Callback", path: "loginCallback", element: LoginCallback, isNavlink: false, disabled: false},
}




