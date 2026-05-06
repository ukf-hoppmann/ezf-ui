import { MenuItem } from "@mui/material";
import config from "../../../../General/Config/Config.ts.tmp";
import { useGetBackendVersionQuery } from "../../../../Redux/MiscAccess/MiscApi";



export default function Version() {
    const { data: backendVersion} = useGetBackendVersionQuery()
    return (
        <MenuItem children={`Version ${config.generalConfig.curVersion} / ${backendVersion}`} />
    )
}