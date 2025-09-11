import { ElementToRender } from "../../../Basics/BasicElements/SideBar";
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarRootLayout";


export default function DetailViewRootLayout() {

    // collection of all elements for the sidebar
    const sidebarElements = () => {
         const elementList: ElementToRender[] = [
            // { itemText: "Patient Info", icon: Person, component: PatientCoreDataView},
            { itemText: "Process Manager", icon: AccountTreeIcon, component: ProcessManagerMainView},
        ];
        return elementList;
    }
   

    
    return(
        <SidebarRootLayout sidebarElements={sidebarElements} />
    )


}