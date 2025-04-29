import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router";
import { useAppDispatch } from "../../../Redux/GetSelectors";
import { setIsLoggedIn } from "../../../Redux/Login/AuthSlice";
import { RootState } from "../../../Redux/ReduxStore";


export default function LoginCallback() {

    // set isLoggedIn to true => loggin status
    const dispatch = useAppDispatch()
    dispatch(setIsLoggedIn(true))


    const isLoggedIn = useSelector((state: RootState) => state.auth.isLoggedIn)
    const navigate = useNavigate()
    const {state} = useLocation()

    // if isLoggedIn is true, navigate to patient table
    useEffect(() => {
        if (isLoggedIn) {
            if (state?.from?.pathname != null){
                navigate("/" + state?.from?.pathname, {replace: true})
            } else {
                navigate("/", {replace: true})
            }
        }
    }, [isLoggedIn])

    return (
        <></>
    )
}