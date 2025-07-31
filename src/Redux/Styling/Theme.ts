/**
 * This module provides functionality to create and retrieve MUI themes based on a given choice.
 * It exports a function `getTheme` that returns a theme object based on the input theme name.
 * The available themes are 'light' and 'dark', with 'dark' being the default.
 * 
 * Functions:
 * - `getTheme(choice: themeNames)`: Returns a theme object based on the provided choice.
 * - `getDarkTheme()`: Creates and returns a dark theme.
 * - `getLightScheme()`: Creates and returns a light theme.
 */

import { themeMaterial } from "ag-grid-community";
import createTheme from "@mui/material/styles/createTheme";

export const enum UKFColors {
    PrimaryRed = "#be0028",
    PrimaryBlue = "#004b96",
    PrimaryGrey = "#c8c8c8",
    SecondaryYellow = "#f5af32",
    SecondaryBlue = "#28b4e6",
    SecondaryBlueGreen = "#00aaaa",
    SecondaryLightPurple = "#8782a5",
    SecondaryGrey = "#aabec8",
    SecondaryRed = "#aa4b5a",
    SecondaryGreen = "#73af55",
    SecondaryWarmRed = "#e64641",
}

export const theme = createTheme({
    colorSchemes: {
        dark: {
            palette: {
                primary: {
                    main: UKFColors.SecondaryBlue,
                },
                secondary: {
                    main: UKFColors.PrimaryRed,
                },
                error: {
                    main: UKFColors.SecondaryWarmRed
                },
                success:{
                    main: UKFColors.SecondaryGreen
                }

            }
        },
        light: {
            palette: {
                primary: {
                    main: UKFColors.PrimaryBlue,
                },
                secondary: {
                    main: UKFColors.PrimaryRed,
                },
                error: {
                    main: UKFColors.SecondaryWarmRed
                },
                success:{
                    main: UKFColors.SecondaryGreen
                }
            }
        },

    },
    // components: {
    //     // Name of the component

    //     MuiStepper: {
    //         defaultProps: {
    //         },
    //         styleOverrides: {
    //             root: {
    //                 border: `5px solid ${UKFColors.PrimaryRed}`
    //             }
    //         }
    //     },


    // },
});

export const getAgGridTheme = (mode: string | undefined) => {
    const defaultTheme = themeMaterial
    const customTheme = defaultTheme.withParams({
    accentColor: UKFColors.PrimaryRed,
    buttonBackgroundColor: mode === "dark" ? UKFColors.SecondaryBlue : UKFColors.PrimaryBlue,
    buttonTextColor: mode === "dark" ? "#000000" : "#FFFFFF",
    inputFocusBorder: mode === "dark" ? {color: UKFColors.SecondaryBlue} : {color: UKFColors.PrimaryBlue},
});
    return customTheme
}