import { MenuItem } from "@mui/material";
import getConfig from "../../../../General/Config/config";
import { useGetBackendVersionQuery } from "../../../../Redux/MiscAccess/MiscApi";



export default function Version() {
    const { data: backendVersion} = useGetBackendVersionQuery()
    return (
        <MenuItem children={`Version ${getConfig().curVersion} / ${backendVersion}`} />
    )
}