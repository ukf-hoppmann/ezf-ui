import { ListItem, ListItemButton, ListItemIcon, ListItemText, Stack } from "@mui/material";
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import React from "react";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";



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
        
        <Stack>
            {getElmentsToRender().map((curEntry) => (
                <SideBarItem
                    key={curEntry.itemText}
                    element={curEntry}
                    setCurrentView={setCurrentView}
                />
            ))}
        </Stack>
    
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
            <ListItemButton
               onClick={() => setCurrentView(React.createElement(element.component))}
            >
                <ListItemIcon>
                    {React.createElement(element.icon)}
                </ListItemIcon>
                <ListItemText primary={element.itemText}/>
            </ListItemButton>
        </ListItem>
    )

}
