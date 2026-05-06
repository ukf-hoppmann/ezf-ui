import { MenuItem } from "@mui/material"
import Config from "../../../../General/Config/Config.ts.tmp"





export default function() {

    // const supersetUrl = "https://cdr-fattouh-hospitalization.5nqhzwbrfc.kn.uniklinik-freiburg.de/superset/welcome/"
    const supersetUrl = Config.miscConfig.superSetUrl
    console.log(supersetUrl);
    

    return (
        <MenuItem
            children= {"Open Superset"}
            onClick={() => window.open(supersetUrl)}
        />
    )

}