import { ListItem, ListItemButton, ListItemIcon, ListItemText, Stack } from "@mui/material";
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import React from "react";
import { Navigate, useNavigate } from "react-router";


export default function SideBar() {

    console.log(React.version)

    return (
        
        <Stack>
            <SideBarItemList />

        </Stack>
    
    )



}


interface ElmentsToRender {
    itemText: string,
    icon: React.ElementType,
    routePath: string
}



function getElmentsToRender(): ElmentsToRender[] {
    const elementList: ElmentsToRender[] = [
        { itemText: "ProcessManager", icon: AccountTreeIcon, routePath: "/ProcessManager"}
    ];
    return elementList;
}



function SideBarItemList () {

    let elementList = getElmentsToRender()

    return (
        <>
            {getElmentsToRender().map((curEntry) => (
                <SideBarItem 
                    itemText={curEntry.itemText}
                    icon={curEntry.icon}
                    routPath={curEntry.routePath}
                />
            ))}
        </>
    )

}






interface SideBarItemProps {
    itemText: string,
    icon: React.ElementType,
    routPath: string
}

function SideBarItem (props: SideBarItemProps) {
    const {
        itemText,
        icon,
        routPath
    } = props

    const navigate = useNavigate()
    
    return (
        <ListItem>
            <ListItemButton
               onClick={() => navigate(routPath)}
            >
                <ListItemIcon>
                    {React.createElement(icon)}
                </ListItemIcon>
                <ListItemText primary={itemText}/>
            </ListItemButton>
        </ListItem>
    )

}
