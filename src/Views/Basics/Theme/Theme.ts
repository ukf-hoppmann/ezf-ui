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

import { createTheme } from "@mui/material"
import { themeNames } from "../../../Redux/General/ThemeSlice";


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
        createTheme({
            palette: {
                mode: 'dark',
            }
        })
    )

}







const getLightScheme = () => {
    return (
        createTheme({
            palette: {
                mode: 'light',
            }
        })
    )
}