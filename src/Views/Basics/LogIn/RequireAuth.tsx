import { JSX } from "@emotion/react/jsx-runtime"
import { useSelector } from "react-redux"
import { Navigate } from "react-router"
import { RootState } from "../../../Redux/ReduxStore"
import { routeInformations } from "../Routes/Routes"

// export  function RequireAuthsss({children}: {children: JSX.Element}) {
//     const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
//     const navigate = useNavigate()
//     const location = useLocation()

//     console.log("RequireAuth: " + isLoggedIn);
    
//     React.useEffect(() => {
//         console.log("RequireAuth useEffect: " + isLoggedIn);
//         if (!isLoggedIn) {
//             navigate(routeInformations.loginView.path, {replace: true})
//         }
//     }, [isLoggedIn])

//     return (
//         <React.Fragment>
//             {children}
//         </React.Fragment>
//     )
// }

interface IRequireAuthProps {
    child: () => JSX.Element
}

export default function RequireAuth(prop: IRequireAuthProps) {
    const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)

    console.log("RequireAuth: " + isLoggedIn);
    

    return isLoggedIn ? <prop.child/> : <Navigate to={"/" + routeInformations.loginView.path} replace />
}


// export default function RequireAuth() {
//     return(
//         <Box sx={{border: "1px solid black", padding: 2, margin: 2}}>
//             <h1>RequireAuth</h1>
//         </Box>
//     )
// }