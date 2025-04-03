/**
 * This slice manages the theme state of the application.
 * It defines a `themeNames` enum with two possible values: 'light' and 'dark'.
 * The initial state is determined based on the user's system preference for dark mode.
 * The slice includes a reducer `setColorTheme` to update the theme state.
 */

import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import createTheme from "@mui/material/styles/createTheme";
import { green, orange } from '@mui/material/colors';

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
    name: 'themeSlice',
    initialState,
    reducers: {

        setColorTheme: (state, action: PayloadAction<themeNames>) => {
            state.colorTheme = action.payload;
        },

    },
});


export default themeSlice.reducer;



export const theme = createTheme({
    colorSchemes: {
        dark: true,
      },
    palette: {
        primary: {
            main: green[500],
        }
    },
    components: {
      // Name of the component

      MuiButtonBase: {
        defaultProps: {
          // The props to change the default for.
          disableRipple: true, // No more ripple, on the whole application 💣!
        },
      },
    },
  });


