/**
 * SideBar component for rendering a vertical navigation menu in the PatientDetailRootLayout.
 * 
 * This component displays a list of selectable items, each associated with an icon and a component view.
 * When an item is selected, the corresponding component is rendered in the main view area.
 * 
 * @component
 * @param {Object} props - The component props.
 * @param {(view: React.ReactNode) => void} props.setCurrentView - Callback to set the currently displayed view.
 * @param {React.ReactNode} props.currentView - The currently displayed view.
 * 
 * @example
 * <SideBar setCurrentView={setCurrentView} currentView={currentView} />
 */
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Stack } from "@mui/material";
import React, { useEffect } from "react";
import { slotPropsBuilder, slotPropsChoices } from "../../../../Redux/Styling/SlotProps";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";
import postLog from '../../../../General/Logging/logger';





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




interface SideBarProps {
    setCurrentView: (view: React.ReactNode) => void,
    currentView: React.ReactNode
}
export default function SideBar(props: SideBarProps) {

    const {
        setCurrentView,
        currentView
    } = props


    return (
        <Stack
            arial-label="Side Bar Stack"
            sx={{height: 'inherit'}}
        >
            {getElmentsToRender().map((curEntry, index) => (
                <SideBarItem
                    key={curEntry.itemText}
                    element={curEntry}
                    setCurrentView={setCurrentView}
                    currentView={currentView}
                    index={index}
                />
            ))}
        </Stack>
    )
}




interface SideBarItemProps {
    element: ElementToRender
    setCurrentView: (view: React.ReactNode) => void,
    currentView: React.ReactNode
    index: Number
}

function SideBarItem (props: SideBarItemProps) {
    const {
        element,
        setCurrentView,
        currentView,
        index
    } = props

    

    useEffect(() => {
        if (!currentView && index === 0){
        postLog({
            logLevel: 'debug',
            screen: true,
            logInfo: {
                aria_label: "Sidebar list item",
                action: "Setting view to " + props.element.itemText 
            }
        })

            setCurrentView(React.createElement(element.component))
        }
    })


    return (
        <ListItem
            aria-label='Sidebar list item'
        >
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
