/**
 * This slice manages the theme state of the application.
 * It defines a `themeNames` enum with two possible values: 'light' and 'dark'.
 * The initial state is determined based on the user's system preference for dark mode.
 * The slice includes a reducer `setColorTheme` to update the theme state.
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';


export const enum themeNames {
    Light = 'light',
    Dark = 'dark'
} 

interface ThemeState {
    colorTheme: themeNames;
}

const initialState: ThemeState = {
    colorTheme: window.matchMedia('(prefers-color-scheme: dark)').matches ? themeNames.Dark : themeNames.Light,
    // colorTheme: themeNames.Light
};

const themeSlice = createSlice({
    name: 'themeSlice',
    initialState,
    reducers: {

        setColorTheme: (state, action: PayloadAction<themeNames>) => {
            state.colorTheme = action.payload;
        },

    },
});

export const { setColorTheme } = themeSlice.actions;

export default themeSlice.reducer;



