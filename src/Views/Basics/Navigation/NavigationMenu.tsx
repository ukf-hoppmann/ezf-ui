import { Avatar, IconButton, Menu, MenuItem } from "@mui/material";
import React from "react";
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps";
import { LdapLoginButton, LdapLogoutButton } from "../LogIn/LoginMainView";



export default function NavigationMenu() {
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    // const [open, setOpen] = React.useState<HTMLElement | null>(null);
    
    
    
    
    
    return (
        <>
            <IconButton
                sx={sxBuilder([slotPropsChoices.disableOutline])}
                onClick={(event) => setAnchorEl(event.currentTarget)}
            >
                <Avatar />
            </IconButton>
            <Menu
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                anchorEl={anchorEl}
            >  
                <MenuItem><LdapLogoutButton/></MenuItem>
                <MenuItem><LdapLoginButton/></MenuItem>

            </Menu>
        </>
    )
}