import { Stack, Switch, Tab, Tabs, useTheme } from "@mui/material";
import { useLocation, useNavigate } from "react-router";
import React from "react";
import { DarkMode, LightMode } from "@mui/icons-material";
import { JSX } from "@emotion/react/jsx-runtime";
import { getRouteList, routeInformations } from "./Routes";


interface INavBarProps {
    changeTheme: () => void,
    ColorSwitch: JSX.Element
}




export default function NavigationBar(props: INavBarProps) {
    const navigate = useNavigate()
    const location = useLocation()
    const theme = useTheme()


    const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
        // setActive(newValue);
        navigate(newValue)
    };

    const ColorSwitch = () => (
    <Stack spacing={0.5} direction='row' sx={{alignItems: 'center'}}>
        <LightMode sx={{ color: theme.palette.text.primary }}/>
        <Switch onChange={props.changeTheme} />
        <DarkMode sx={{ color: theme.palette.text.primary }}/>
    </Stack>
    )

    // const setDefaultTab = () => {
    //     const basePath = "/" + routeInformations.patientTable.path
    //     navigate(basePath)
    //     return (
    //         basePath
    //     )
    // }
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
                            />
                        )
                    }
                })}
            </Tabs>
        </Stack>
    )
  }