import { Stack } from "@mui/material";
import { routeInformations } from "./Routes";
import { NavLink } from "react-router";
import styles from './NavigationBar.module.css';
import { JSX } from "@emotion/react/jsx-runtime";


interface INavBarProps {
    colorThemeSwitch: JSX.Element
}

export default function NavBar(props: INavBarProps) {
    const layout = (isActive: boolean) => isActive ? styles.active : styles.navLinks;
  
    return (
        <Stack spacing={2} direction='row'>
            {props.colorThemeSwitch}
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