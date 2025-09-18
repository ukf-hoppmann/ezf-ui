/**
 * SideBar component renders a vertical stack of sidebar items, each representing a selectable view.
 *
 * @component
 * @param {Object} props - Component props.
 * @param {(view: React.ReactNode) => void} props.setCurrentView - Callback to set the currently displayed view.
 * @param {React.ReactNode} props.currentView - The currently selected view component.
 * @param {ElementToRender[]} props.elementsToRender - Array of elements to render in the sidebar.
 *
 * @returns {JSX.Element} The rendered sidebar component.
 */

/**
 * Represents an element to render in the sidebar.
 *
 * @typedef {Object} ElementToRender
 * @property {string} itemText - The text label for the sidebar item.
 * @property {React.ElementType} icon - The icon component to display.
 * @property {React.ComponentType} component - The component to render when the item is selected.
 */

/**
 * SideBarItem component renders a single item in the sidebar.
 *
 * @param {Object} props - Component props.
 * @param {ElementToRender} props.element - The sidebar element to render.
 * @param {(view: React.ReactNode) => void} props.setCurrentView - Callback to set the currently displayed view.
 * @param {React.ReactNode} props.currentView - The currently selected view component.
 * @param {number} props.index - The index of the sidebar item.
 *
 * @returns {JSX.Element} The rendered sidebar item.
 */
import { ListItem, ListItemButton, ListItemIcon, ListItemText, Paper, Stack } from "@mui/material"
import React, { ReactNode, useEffect, useState } from "react"
import postLog from "../../../../General/Logging/logger"
import { slotPropsBuilder, slotPropsChoices } from "../../../../Redux/Styling/SlotProps"


export interface ElementToRender {
    itemText: string,
    icon: React.ElementType,
    component: React.ComponentType
}

export interface ISidebarInjections {
    setHeaderView: (header: ReactNode) => void;
}


interface SideBarProps {
    setCurrentView: (view: React.ReactNode) => void,
    currentView: React.ReactNode
    elementsToRender: ElementToRender[]
}

export default function SideBar({
    setCurrentView,
    currentView,
    elementsToRender
}: SideBarProps) {
    const [currentSelected, setCurrentSelected] = useState<ElementToRender | null>(null)

    const setNextView = (element: ElementToRender | null) => {
        if (!element) return
        setCurrentSelected(element)
        setCurrentView(React.createElement(element.component))
    }

    useEffect(() => {
        if (currentView == null && elementsToRender.length > 0) {
            setCurrentView(React.createElement(elementsToRender[0].component))
        }
    }, [])





    return (
        <Stack
            arial-label="Side Bar Stack"
            sx={{height: 'inherit'}}
        >
            {elementsToRender.map((curEntry, index) => (
                <SideBarItem
                    key={curEntry.itemText}
                    element={curEntry}
                    setNextView={setNextView}
                    currentSelected={currentSelected}
                    index={index}
                />
            ))}
        </Stack>
    )
}




interface SideBarItemProps {
    element: ElementToRender | null
    currentSelected: ElementToRender | null
    setNextView: (element: ElementToRender) => void
    index: Number
}

function SideBarItem (props: SideBarItemProps) {
    const {
        element,
        currentSelected, 
        setNextView,
        index
    } = props


    return (
        <ListItem
            aria-label='Sidebar list item'
        >
            <Paper
                sx={{
                    width: '100%',
                    bgcolor: (currentSelected?.itemText === element?.itemText) ? 'secondary.main' : 'inherit'
                }}
            >
                <ListItemButton
                    onClick={() => setNextView(element)}
                >
                    <ListItemIcon
                        children= {React.createElement(element.icon)}
                    />
                        
                    <ListItemText 
                        primary={element.itemText}
                        slotProps={slotPropsBuilder([slotPropsChoices.getHiddenOverflow])}
                    />
                </ListItemButton>
            </Paper>
        </ListItem>
    )

}
