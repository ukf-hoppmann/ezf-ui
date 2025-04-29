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
import { Button, Stack, Switch, Tab, Tabs, useColorScheme, useMediaQuery } from "@mui/material";
import React, { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps";
import { getRouteList, routeInformations } from "./Routes";
import { useLazyGetLogoutQuery, useLazyGetLogoutUrlQuery } from "../../../Redux/Login/AuthApi";
import { LdapLogoutButton } from "../LogIn/LoginMainView";



export default function NavigationBar() {
    const navigate = useNavigate()
    const location = useLocation()
    const { mode, setMode } = useColorScheme();
    const [isChecked, setIsChecked] = React.useState(useMediaQuery('(prefers-color-scheme: dark)') ? true : false);


    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        navigate(newValue)
    };


    const ColorSwitch = () => (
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

    const routePaths = getRouteList().map(route => "/" + route.path);
    const selectedTab = routePaths.includes(location.pathname) ? location.pathname : "/" + routeInformations.patientTable.path;

    return (
        <Stack spacing={2} direction='row' >
            <ColorSwitch />
            <Tabs
                value={selectedTab}
                variant="scrollable"
                scrollButtons="auto"
                onChange={handleTabChange}

            >
                {getRouteList().map((element) => {
                    if (element.isNavlink) {
                        return (
                            <Tab
                                label={element.name}
                                key={element.path}
                                value={"/" + element.path}
                                sx={sxBuilder([slotPropsChoices.disableOutline])}
                            />
                        )
                    }
                })}
            </Tabs>
            <LdapLogoutButton />
        </Stack>
    )
}


