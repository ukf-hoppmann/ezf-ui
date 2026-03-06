import { LoginOutlined, LogoutOutlined } from "@mui/icons-material";
import { Box, Button } from "@mui/material";
import { useEffect } from "react";
import { useLazyGetLoginUrlQuery, useLazyGetLogoutQuery, useLazyGetLogoutUrlQuery } from "../../../Redux/Auth/AuthApi";
import { setIsLoggedIn } from "../../../Redux/Auth/AuthSlice";
import { patientManagerApi } from "../../../Redux/Api/PatientManager/PatientManagerApi";
import { useAppDispatch } from "../../../Redux/ReduxStore";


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
            onClick={() => {
                patientManagerApi.util.invalidateTags(['CleanCache'])
                getLoginUrl()
            }}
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
