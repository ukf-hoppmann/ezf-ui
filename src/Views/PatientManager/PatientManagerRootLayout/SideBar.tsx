import { ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Stack } from "@mui/material";
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import React from "react";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";
import { slotPropsChoices, slotPropsBuilder } from "../../../Redux/Styling/SlotProps";



interface SideBarProps {
    setCurrentView: (view: React.ReactNode) => void,
}


interface ElementToRender {
    itemText: string,
    icon: React.ElementType,
    component: React.ComponentType
}

function getElmentsToRender(): ElementToRender[] {
    const elementList: ElementToRender[] = [
        // { itemText: "Patient Info", icon: Person, component: PatientCoreDataView},
        { itemText: "Process Manager", icon: AccountTreeIcon, component: ProcessManagerMainView},
    ];
    return elementList;
}




export default function SideBar(props: SideBarProps) {

    const {
        setCurrentView
    } = props




    return (
        <Paper
        sx={{height: '100%'}}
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
            >
                <ListItemButton
                    onClick={() => setCurrentView(React.createElement(element.component))}
                >
                    <ListItemIcon>
                        {React.createElement(element.icon)}
                    </ListItemIcon>
                    <ListItemText 
                        primary={element.itemText}
                        slotProps={slotPropsBuilder([slotPropsChoices.getHiddenOverflow])}
                    />
                </ListItemButton>
            </Paper>
        </ListItem>
    )

}
