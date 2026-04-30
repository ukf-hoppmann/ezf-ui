/**
 * NavigationBar component provides a navigation interface for the application.
 * It includes a theme toggle switch and a set of tabs for navigating between routes.
 *
 * @param {INavBarProps} props - The properties passed to the component.
 * @param {() => void} props.changeTheme - A function to toggle the application's theme.
 *
 * @returns {JSX.Element} The rendered NavigationBar component.
 *
 * @component
 *
 * @example
 * // Example usage:
 * <NavigationBar changeTheme={toggleThemeFunction} />
 *
 * @remarks
 * - The component uses Material-UI components such as `Stack`, `Switch`, `Tabs`, and `Tab`.
 * - It dynamically generates tabs based on the route list provided by `getRouteList`.
 * - The `ColorSwitch` subcomponent is used to toggle between light and dark themes.
 * - The selected tab is determined by the current location's pathname.
 *
 * @dependencies
 * - `@mui/material` for UI components.
 * - `@mui/icons-material` for theme icons.
 * - `react-router` for navigation handling.
 * - `getRouteList` and `routeInformations` for route configuration.
 */


import { DarkMode, LightMode } from "@mui/icons-material";
import { FormControl, Grid, MenuItem, Select, Stack, Switch, Tab, Tabs, useColorScheme, useMediaQuery } from "@mui/material";
import React from "react";
import { useLocation, useNavigate } from "react-router";
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps";
import NavigationMenu from "./Menu/NavigationMenu";
import { getRouteList } from "./Routes";
import { useTranslation } from "react-i18next";



export default function NavigationBar() {
    const navigate = useNavigate()
    const location = useLocation()
    const { setMode } = useColorScheme();
    const [isChecked, setIsChecked] = React.useState(useMediaQuery('(prefers-color-scheme: dark)') ? true : false);


    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        navigate(newValue)
    };


    const ThemeSwitch = () => (
        <Stack spacing={0.5} direction='row' sx={{ alignItems: 'center' }}>
            <LightMode />
            <Switch
                checked={isChecked}
                onChange={() => {
                    setIsChecked(!isChecked)
                    isChecked ? setMode("light") : setMode("dark")
                }}
            />
            <DarkMode />
        </Stack>
    )

    // extract route paths that will create a tab for navigation
    const routePaths = getRouteList().map(route => {
        if (route.isNavlink)
            return "/" + route.path
    }).filter(route => route != null);


    return (
        <Grid container>
            <Grid>
                <NavigationMenu />
            </Grid>

            <Grid size={0.2} />

            <Grid>
                <LanguageSwitcher />
            </Grid>

            <Grid size={0.2} />

            <Grid>
                <ThemeSwitch />
            </Grid>

            <Grid size={0.2} />

            <Grid>  
                <Tabs
                    value={routePaths.includes(location.pathname) ? location.pathname : false}
                    variant="scrollable"
                    scrollButtons="auto"
                    onChange={handleTabChange}
                >
                    {getRouteList().map((element) => {
                        if (element.isNavlink) {
                            return (
                                <Tab
                                    disabled = {element.disabled}
                                    label={element.name}
                                    key={element.path}
                                    value={"/" + element.path}
                                    sx={sxBuilder([slotPropsChoices.disableOutline])}
                                />
                            )
                        }
                    })}
                </Tabs>
            </Grid>

        </Grid>
    )
}






function LanguageSwitcher() {

    const { i18n } = useTranslation();
    const [language, setLanguage] = React.useState(i18n.language)
    console.log(i18n.language);
    
    
    return (
        <FormControl size="small" sx={{minWidth: 80, maxHeight: 10}}>
            <Select
                variant="standard"
                value={language}
                onChange={(event) => {
                    setLanguage(event.target.value);
                    i18n.changeLanguage(event.target.value);
                }}
            >
                <MenuItem value="de" children="🇩🇪 DE" />
                <MenuItem value="en" children="🇬🇧 EN" />

            </Select>

        </FormControl>

    );


}