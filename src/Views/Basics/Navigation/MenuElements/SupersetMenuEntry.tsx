import { MenuItem } from "@mui/material"
import { getConfig } from "../../../../General/Config/Config";





export default function() {

    const supersetUrl = getConfig().misc.supersetUrl
    console.log(supersetUrl);
    

    return (
        <MenuItem
            children= {"Open Superset"}
            onClick={() => window.open(supersetUrl)}
        />
    )

}