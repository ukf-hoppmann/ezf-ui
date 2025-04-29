import { JSX } from "@emotion/react/jsx-runtime"
import { useSelector } from "react-redux"
import { RootState } from "../../../Redux/ReduxStore"
import React from "react"
import { routeInformations } from "../Routes/Routes"
import { Navigate, useLocation, useNavigate } from "react-router"
import { Box } from "@mui/material"

// export default function RequireAuth({children}: {children: JSX.Element}) {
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
    children: JSX.Element
}

export default function RequireAuth({children}: IRequireAuthProps) {
    const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)

    console.log("RequireAuth: " + isLoggedIn);
    

    return isLoggedIn ? children : <Navigate to={"/" + routeInformations.loginView.path} replace />
}


// export default function RequireAuth() {
//     return(
//         <Box sx={{border: "1px solid black", padding: 2, margin: 2}}>
//             <h1>RequireAuth</h1>
//         </Box>
//     )
// }