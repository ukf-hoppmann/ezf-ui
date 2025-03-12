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
};

const themeSlice = createSlice({
    name: 'theme',
    initialState,
    reducers: {

        setColorTheme: (state, action: PayloadAction<themeNames>) => {
            state.colorTheme = action.payload;
        },

    },
});

export const { setColorTheme } = themeSlice.actions;

export default themeSlice.reducer;

// // Listen to browser color scheme changes
// const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
// mediaQuery.addEventListener('change', (e) => {
//     const colorScheme = e.matches ? 'dark' : 'light';
//     store.dispatch(setColorScheme(colorScheme));
// });