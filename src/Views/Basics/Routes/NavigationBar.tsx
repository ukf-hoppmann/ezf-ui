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


import { Stack, Switch, Tab, Tabs, useTheme } from "@mui/material";
import { useLocation, useNavigate } from "react-router";
import React from "react";
import { DarkMode, LightMode } from "@mui/icons-material";
import { getRouteList, routeInformations } from "./Routes";
import { builderChoices, sxBuilder } from "../../../Redux/Styling/SlotProps";


interface INavBarProps {
    changeTheme: () => void,
}

export default function NavigationBar(props: INavBarProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const theme = useTheme()
    const [isChecked, setIsChecked] = React.useState(theme.palette.mode === "dark" ? true : false);


    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        navigate(newValue)
    };

    const ColorSwitch = () => (
    <Stack spacing={0.5} direction='row' sx={{alignItems: 'center'}}>
        <LightMode sx={{ color: theme.palette.text.primary }}/>
        <Switch 
            onChange={ () => {
                props.changeTheme()
                setIsChecked(!isChecked) 
            }}
            checked={isChecked} 
        />
        <DarkMode sx={{ color: theme.palette.text.primary }}/>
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
                                sx={sxBuilder([builderChoices.disableOutline])}
                            />
                        )
                    }
                })}
            </Tabs>
        </Stack>
    )
  }