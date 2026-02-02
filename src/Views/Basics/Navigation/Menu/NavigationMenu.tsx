import { Avatar, IconButton, Menu } from "@mui/material";
import React from "react";
import { slotPropsChoices, sxBuilder } from "../../../../Redux/Styling/SlotProps";
import Version from "../MenuElements/HelpMenu";
import { LoginMenuItem, LogoutMenuItem } from "../MenuElements/LoginMenu";
import SupersetMenuEntry from "../MenuElements/SupersetMenuEntry";
import Submenu from "./Submenu";



export default function NavigationMenu() {
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const [activeSubmenu, setActiveSubmenu] = React.useState<string | null>(null);
    const [activeSubmenuAnchorEl, setActiveSubmenuAnchorEl] = React.useState<HTMLElement | null>(null);

    const closeAll = () => {
        setAnchorEl(null);
        setActiveSubmenu("");
        setActiveSubmenuAnchorEl(null);
    };
    

    
    return (
        <>
            <IconButton
                size="large"
                sx={sxBuilder([slotPropsChoices.disableOutline])}
                onClick={(event) => setAnchorEl(event.currentTarget)}
            >
                <Avatar
                    src="/favicon/DNA_Ball_no_BG.png"
                />
            </IconButton>

            <Menu
                open={Boolean(anchorEl)}
                onClose={closeAll}
                anchorEl={anchorEl}
            >  
                
                <Submenu
                    activeSubmenu={activeSubmenu}
                    setActiveId={setActiveSubmenu}
                    label='About'
                    activeSubAnchorEl={activeSubmenuAnchorEl}
                    setActiveSubAnchorEl={setActiveSubmenuAnchorEl}    
                >
                    <Version />
                </Submenu>



                <Submenu
                    activeSubmenu={activeSubmenu}
                    setActiveId={setActiveSubmenu}
                    label='Account'
                    activeSubAnchorEl={activeSubmenuAnchorEl}
                    setActiveSubAnchorEl={setActiveSubmenuAnchorEl}    
                >
                    <LoginMenuItem />
                    <LogoutMenuItem />

                </Submenu>



                <Submenu 
                    activeSubmenu={activeSubmenu}
                    setActiveId={setActiveSubmenu}
                    label='Superset'
                    activeSubAnchorEl={activeSubmenuAnchorEl}
                    setActiveSubAnchorEl={setActiveSubmenuAnchorEl}    
                >
                    <SupersetMenuEntry />
                </Submenu>








                {/* <MenuItem children={<LdapLogoutButton />} />

                <MenuItem children={<LdapLoginButton />} /> */}
                {/* <LoginMenu /> */}
                {/* <MenuItem 
                    children={<LoginMenu />}
                /> */}


                {/* <MenuItem children={<SupersetMenuEntry />} />
                <MenuItem 
                    children={<Login />} 
                    // onClick={() => login()}
                /> */}



                {/* <MenuItem>Version {getConfig().curVersion +" / " + backendVersion}</MenuItem>

                <MenuItem><LdapLogoutButton/></MenuItem>
                <MenuItem><LdapLoginButton/></MenuItem>
                <MenuItem></MenuItem> */}
                

            </Menu>
        </>
    )
}