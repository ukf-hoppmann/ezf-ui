// import { useSelector } from "react-redux";
// import { useGetLoginUrlQuery } from "../../../Redux/Login/LoginApi";
// import { RootState } from "../../../Redux/ReduxStore";
import { useAppDispatch } from "../../../Redux/General/GetSelectors";
import { useEffect } from "react";
import { useGetLoginUrlQuery } from "../../../Redux/Login/LoginApi";
import { setLoginUrl } from "../../../Redux/Login/LoginSlice";


export default function loginView() {
    const dispatch = useAppDispatch()
    const { data: loginUrl } = useGetLoginUrlQuery();

    useEffect(() => {
        console.log("Login URL set in Redux store: ", loginUrl);
        if (loginUrl) {
            dispatch(setLoginUrl(loginUrl));
        }
    }, [loginUrl]);
    console.log("Login URL: ", loginUrl);

    // dispatch(setIsLoggedIn(false));

    return (
        <div>
        <h1>Login</h1>
        <p>Login to the application</p>
        </div>
    )

}
