import { Stack } from "@mui/material";
import { routeInformations } from "./Routes";
import { NavLink } from "react-router";
import styles from './NavigationBar.module.css';


export default function NavBar() {
    const layout = (isActive: boolean) => isActive ? styles.navLinks : styles.navLinks;
  
    return (
        <Stack spacing={2} direction='row'>
            {
                Object.entries(routeInformations).map(
                    ([key, value]) => 
                    <NavLink
                        to={value.name}
                        className={({isActive}) => layout(isActive)}
                        key={key}
                    >
                        {value.name}
                    </NavLink>
                )
            }
        </Stack>
    )
  }