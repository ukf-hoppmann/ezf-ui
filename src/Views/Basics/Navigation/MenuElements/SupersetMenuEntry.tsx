import { MenuItem } from "@mui/material"





export default function() {

    const supersetUrl = "https://cdr-fattouh-hospitalization.5nqhzwbrfc.kn.uniklinik-freiburg.de/superset/welcome/"

    return (
        <MenuItem
            children= {"Superset"}
            onClick={() => window.open(supersetUrl)}
        />
    )

}