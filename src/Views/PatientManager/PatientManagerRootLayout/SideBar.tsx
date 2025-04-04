import { ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Stack } from "@mui/material";
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import React from "react";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";
import { getHiddenOverflow } from "../../../Redux/Styling/SlotProps";



interface SideBarProps {
    setCurrentView: (view: React.ReactNode) => void,
}


interface ElementToRender {
    itemText: string,
    icon: React.ElementType,
    routePath: string,
    component: React.ComponentType
}

function getElmentsToRender(): ElementToRender[] {
    const elementList: ElementToRender[] = [
        { itemText: "ProcessManager", icon: AccountTreeIcon, routePath: "/ProcessManager", component: ProcessManagerMainView}
    ];
    return elementList;
}




export default function SideBar(props: SideBarProps) {

    const {
        setCurrentView
    } = props




    return (
        <Paper
        sx={{height: '100vh'}}
        >
            <Stack>
                {getElmentsToRender().map((curEntry) => (
                    <SideBarItem
                        key={curEntry.itemText}
                        element={curEntry}
                        setCurrentView={setCurrentView}
                    />
                ))}
            </Stack>
        </Paper>
    
    )



}




interface SideBarItemProps {
    element: ElementToRender
    setCurrentView: (view: React.ReactNode) => void,
}

function SideBarItem (props: SideBarItemProps) {
    const {
        element,
        setCurrentView
    } = props

    return (
        <ListItem>
            <Paper 
                sx={{width: '100%'}}
                // variant='outlined'
                // elevation={10}
            >
                <ListItemButton
                    onClick={() => setCurrentView(React.createElement(element.component))}
                >
                    <ListItemIcon>
                        {React.createElement(element.icon)}
                    </ListItemIcon>
                    <ListItemText 
                        primary={element.itemText} 
                        slotProps={getHiddenOverflow()}
                    />
                </ListItemButton>
            </Paper>
        </ListItem>
    )

}
