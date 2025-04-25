import { createSlice } from "@reduxjs/toolkit";




interface LoginState {
    loginUrl: string;
    isLoggedIn: boolean;
}

const initialState: LoginState = {
    loginUrl: "",
    isLoggedIn: false,
};

const loginSlice = createSlice({
    name: 'login',
    initialState,
    reducers: {

        setIsLoggedIn: (state, action) => {
            state.isLoggedIn = action.payload;
        },

        setLoginUrl: (state, action) => {
            state.loginUrl = action.payload;
        }
    },
});
export const { 
    setLoginUrl,
    setIsLoggedIn
} = loginSlice.actions;

export default loginSlice.reducer;