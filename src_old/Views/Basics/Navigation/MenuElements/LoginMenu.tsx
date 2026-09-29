import { MenuItem } from "@mui/material";
import { useLazyGetLoginUrlQuery, useLazyGetLogoutQuery, useLazyGetLogoutUrlQuery } from "../../../../Redux/Auth/AuthApi";
import { setIsLoggedIn } from "../../../../Redux/Auth/AuthSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";




export function LoginMenuItem() {
    const dispatch  = useAppDispatch()
    const [getLoginUrl] = useLazyGetLoginUrlQuery()

    const login = () => getLoginUrl().then((response: any) => {
        if (response.data) {
            dispatch(setIsLoggedIn(true));
            window.location.replace(response.data);
        }
    })

    return(
        <MenuItem onClick={login}>
            LDAP Login
        </MenuItem>

    )

}



export function LogoutMenuItem() {
    const [getLogoutUrl] = useLazyGetLogoutUrlQuery()
    const [getLogout] = useLazyGetLogoutQuery()

    const logout = () => getLogoutUrl().then((response) => {
        if (response.data) {
            getLogout()
            window.location.replace(response.data)
        }
    })

    return(
        <MenuItem onClick={logout}>
            LDAP Logout
        </MenuItem>
    )


}