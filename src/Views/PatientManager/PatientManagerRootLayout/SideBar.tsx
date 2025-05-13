import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { Chip, ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Stack } from "@mui/material";
import React from "react";
import { slotPropsBuilder, slotPropsChoices } from "../../../Redux/Styling/SlotProps";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";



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
        <Stack
            arial-label="Side Bar Stack"
            sx={{height: 'inherit'}}
        >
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
        <>
            <Stack>
                {/* <Chip
                    variant="outlined"
                    icon={<element.icon />}
                    onClick={() => setCurrentView(React.createElement(element.component))}
                    label={element.itemText}
                    size="medium"
                /> */}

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
            </Stack>
        </>
    )

}
