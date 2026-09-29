import { createSlice } from "@reduxjs/toolkit";




interface LoginState {
    loginUrl: string;
    isLoggedIn: boolean;
}

const initialState: LoginState = {
    loginUrl: "",
    isLoggedIn: true,
};

const authSlice = createSlice({
    name: 'auth',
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
} = authSlice.actions;

export default authSlice.reducer;