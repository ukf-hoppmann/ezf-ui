import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { setIsLoggedIn } from "../../../Redux/Auth/AuthSlice";
import { RootState, useAppDispatch } from "../../../Redux/ReduxStore";


export default function LoginCallback() {
    // const {firstName, lastName} = useParams()
    const dispatch = useAppDispatch()
    dispatch(setIsLoggedIn(true))
    
    const [searchParams] = useSearchParams();
    const firstName = searchParams.get("firstName");
    const lastName = searchParams.get("lastName");

    console.log("You are logged in as: " + firstName + " " + lastName);
    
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