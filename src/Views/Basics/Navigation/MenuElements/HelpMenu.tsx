import { MenuItem } from "@mui/material";
import { useGetBackendVersionQuery } from "../../../../Redux/MiscAccess/MiscApi";
import { getConfig } from "../../../../General/Config/Config";



export default function Version() {
    const { data: backendVersion} = useGetBackendVersionQuery()
    const curVersion = getConfig().general.version
    return (
        <MenuItem children={`Version ${curVersion} / ${backendVersion}`} />
    )
}