import { LoginOutlined, LogoutOutlined } from "@mui/icons-material";
import { Box, Button } from "@mui/material";
import { useEffect } from "react";
import { useAppDispatch } from "../../../Redux/GetSelectors";
import { useLazyGetLoginUrlQuery, useLazyGetLogoutQuery, useLazyGetLogoutUrlQuery } from "../../../Redux/Login/AuthApi";
import { setIsLoggedIn } from "../../../Redux/Login/AuthSlice";


export default function loginView() {
    return (
        <Box 
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="50vh"
            // margin='auto'
        >
            {/* <h1>Login with LDAP</h1> */}
            <LdapLoginButton small/>
        </Box>
    )

}




export function LdapLoginButton({small} : {small?: boolean}) {
    const [getLoginUrl, {data: fetchedLoginUrl, isSuccess: isLoginUrlSuccess}] = useLazyGetLoginUrlQuery()
    const dispatch = useAppDispatch()
    useEffect(() => {
        if (fetchedLoginUrl) {
            dispatch(setIsLoggedIn(true));
            window.location.replace(fetchedLoginUrl);
        }
    }, [isLoginUrlSuccess]);

    return (
        <Button
            {...small ? {} : {fullWidth: true}}
            startIcon={<LoginOutlined />}
            variant="contained"
            onClick={() => getLoginUrl()}
        > Login with LDAP </Button>
    )
}
    

export function LdapLogoutButton() {
    const [getLogoutUrl, {data: logoutUrl, isSuccess: isLogoutUrlSuccess}] = useLazyGetLogoutUrlQuery()
    const [getLogout] = useLazyGetLogoutQuery()
    useEffect(() => {
        if (logoutUrl) {
            getLogout()
	    window.location.replace(logoutUrl);
	    //window.open(logoutUrl)
            //getLogout()
            //window.location.reload()
        }
    }, [isLogoutUrlSuccess]);

    return (
        <Button
            fullWidth
            startIcon={<LogoutOutlined />}
            variant="contained"
            onClick={() => getLogoutUrl()}
        >
            LDAP LogOut
        </Button>
    )
}
