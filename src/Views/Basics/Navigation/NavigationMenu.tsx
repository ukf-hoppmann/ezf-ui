import { Avatar, IconButton, Menu, MenuItem } from "@mui/material";
import React from "react";
import { slotPropsChoices, sxBuilder } from "../../../Redux/Styling/SlotProps";
import { LdapLoginButton, LdapLogoutButton } from "../LogIn/LoginMainView";
import getConfig from "../../../General/Config/config";
import { useGetBackendVersionQuery } from "../../../Redux/MiscAccess/MiscApi";



export default function NavigationMenu() {
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const {data: backendVersion} = useGetBackendVersionQuery()

    console.log(backendVersion);
    

    
    return (
        <>
            <IconButton
                size="large"
                sx={sxBuilder([slotPropsChoices.disableOutline])}
                onClick={(event) => setAnchorEl(event.currentTarget)}
            >
                <Avatar
                    src="/favicon/DNA_ball_no_BG.png"
                />
            </IconButton>
            <Menu
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                anchorEl={anchorEl}
            >  
                <MenuItem>Version {getConfig().curVersion +" / " + backendVersion}</MenuItem>
                <MenuItem><LdapLogoutButton/></MenuItem>
                <MenuItem><LdapLoginButton/></MenuItem>
                

            </Menu>
        </>
    )
}