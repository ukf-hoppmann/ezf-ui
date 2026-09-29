import { JSX } from "@emotion/react/jsx-runtime"
import { useSelector } from "react-redux"
import { Navigate } from "react-router"
import { RootState } from "../../../Redux/ReduxStore"
import { routeInformations } from "../Navigation/Routes"


interface IRequireAuthProps {
    child: () => JSX.Element
}

export default function RequireAuth(props: IRequireAuthProps) {
    const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
    return isLoggedIn ? <props.child /> : <Navigate to={"/" + routeInformations.loginView.path} replace />
}