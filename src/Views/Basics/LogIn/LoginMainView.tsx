import { Box, Button } from "@mui/material";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLazyGetLoginUrlQuery, useLazyGetLogoutQuery, useLazyGetLogoutUrlQuery } from "../../../Redux/Login/AuthApi";
import { RootState } from "../../../Redux/ReduxStore";
import { useLazyGetPatientListQuery } from "../../../Redux/PatientManager/PatientManagerApi";
import { useAppDispatch } from "../../../Redux/GetSelectors";
import { setIsLoggedIn } from "../../../Redux/Login/AuthSlice";


export default function loginView() {
    // const [getLoginUrl, { data: fetchedLoginUrl, isSuccess }] = useLazyGetLoginUrlQuery();
    const [getLoginUrl, {data: fetchedLoginUrl, isSuccess: isLoginUrlSuccess}] = useLazyGetLoginUrlQuery()
    const [getLogoutUrl, {data: logoutUrl, isSuccess: isLogoutUrlSuccess}] = useLazyGetLogoutUrlQuery()
    const [getLogout] = useLazyGetLogoutQuery()
    const loginUrl = useSelector((state: RootState) => state.auth.loginUrl)
    const [getPatientList, {status, isError, error}] = useLazyGetPatientListQuery()

    const dispatch = useAppDispatch()

    useEffect(() => {
        // console.log("******");
        
        // console.log(fetchedLoginUrl);
        if (fetchedLoginUrl) {
            dispatch(setIsLoggedIn(true));
            window.location.replace(fetchedLoginUrl);
        }
    }, [isLoginUrlSuccess]);

    useEffect(() => {
        // console.log(logoutUrl);
        if (logoutUrl) {
            window.location.replace(logoutUrl);
            getLogout()
        }
    }, [isLogoutUrlSuccess]);

    useEffect(() => {
        // console.log("status");
        // console.log(status);
    }, [status]);
    useEffect(() => {
        // console.log("isError");
        // console.log(isError);
        // if (typeof(error) == 'FETCH_ERROR') {

        // }
        if (error && 'status' in error) {
            console.log(error.status);
        }
        
    }, [isError]);


    // console.log(loginUrl);
    

    // useEffect(() => {console.log(isSuccess);}, [isSuccess]);
    // useEffect(() => {console.log(status);}, [status]);
    // useEffect(() => {console.log();}, [])
    // useEffect(() => {}, []);

    return (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
            <h1>Login</h1>
            <LdapLoginButton />
            <LdapLogoutButton />
            {/* <Button
                variant="contained"
                onClick={() => getLoginUrl()}
            > LDAP Login </Button> */}

            {/* <Button
                variant="contained"
                onClick={() => getLogoutUrl()}

            >
                LogOut
            </Button> */}

            <Button
                variant="contained"
                onClick={() => getPatientList()}
            > Patient List</Button>

            {/* <Button variant="contained" onClick={() => getLoginUrl()}>Get Login URL</Button> */}
            <h3>{loginUrl != "" ? loginUrl : "NOPE"}</h3>
        </Box>
    )

}




export function LdapLoginButton() {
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
            variant="contained"
            onClick={() => getLoginUrl()}
        > LDAP Login </Button>
    )
}
    


export function LdapLogoutButton() {
    const [getLogoutUrl, {data: logoutUrl, isSuccess: isLogoutUrlSuccess}] = useLazyGetLogoutUrlQuery()
    const [getLogout] = useLazyGetLogoutQuery()
    useEffect(() => {
        if (logoutUrl) {
            window.open(logoutUrl)
            getLogout()
            window.location.reload()
            // if (logoutWindwo) {
            //     logoutWindwo.close()
            // }
        }
    }, [isLogoutUrlSuccess]);
    return (
        <Button
            variant="contained"
            onClick={() => getLogoutUrl()}
        >
            LDAP LogOut
        </Button>
    )
}