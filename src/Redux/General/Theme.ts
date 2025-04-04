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

import { createTheme as createMuiTheme } from "@mui/material"
import { createTheme as createGridTheme, themeAlpine, themeBalham, themeMaterial } from "ag-grid-community";
import { themeNames } from "./ThemeSlice";


export let getTheme = (choice: themeNames) => {

    switch (choice) {
        case themeNames.Light:
            return getLightScheme();
        case themeNames.Dark:
            return getDarkTheme();
        default:
            return getLightScheme()
    }   
}






const getDarkTheme = () => {
    return (
        createMuiTheme({
            palette: {
                mode: 'dark',
            }
        })
    )

}







const getLightScheme = () => {
    return (
        createMuiTheme({
            palette: {
                mode: 'light',
            }
        })
    )
}








export const getAgGridTheme = (theme: themeNames) => {
    const defaultTheme = themeMaterial
    const customTheme = defaultTheme
    // .withParams({
    //     backgroundColor: var(--ag-odd-row-background-color),
    // })

    return customTheme

}