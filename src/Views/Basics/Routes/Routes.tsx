import { JSX } from '@emotion/react/jsx-runtime';
import {
  createBrowserRouter,
  Navigate,
  RouteObject
} from 'react-router';
import PatientManagerRootLayout from '../../PatientManager/PatientManagerRootLayout/PatientManagerRootLayout';
import PatientOverviewMainView from '../../PatientManager/PatientTable/PatientOverviewMainView';
import loginView from '../LogIn/LoginMainView';
import RequireAuth from '../LogIn/RequireAuth';
import RootLayout from '../RootLayout/RootLayout';
import LoginCallback from '../LogIn/Logincallback';


export default function getRoutes(): ReturnType<typeof createBrowserRouter> {
    const routes: RouteObject[] = [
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
              // <RequireAuth><routeInformations.patientTable.class/></RequireAuth>
            ),
          },

          // single patient
          {
            path: routeInformations.singlePatient.path,
            element: (
              <RequireAuth child={routeInformations.singlePatient.class}/>
              // <RequireAuth><routeInformations.singlePatient.class/></RequireAuth>
            ),
          },
        ],
      },
    ];

    return createBrowserRouter(routes)
}




// original version

// export default function getRoutes(): ReturnType<typeof createBrowserRouter> {

//   return createBrowserRouter(
//     createRoutesFromElements(
//       <Route>
        
//         // Login route
//         <Route path={routeInformations.loginView.path} element={<routeInformations.loginView.class />} />
          
//           {/* Main route redirects to overview */}
//           <Route path='/' element={<Navigate to={"/" + routeInformations.patientTable.path} replace />} />
//             <Route path='/*' element={<RootLayout />}>
//               {/* sub routes */}
//               {/* => RequireAuth is used to protect the routes and redirects to login if not logged in */}
//               <Route path={routeInformations.patientTable.path} element={<RequireAuth children={<routeInformations.patientTable.class />} />} />
//               <Route path={routeInformations.singlePatient.path} element={<RequireAuth children={<routeInformations.singlePatient.class />} />} />
//             </Route>
//       </Route>

//     )
//   );
// }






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
  loginCallback: {name: "Login Callback", path: "loginCallback", class: LoginCallback, isNavLink: false},
  // patientManager: {name: "PatientManager", class: PatientManagerRootLayout},
}




