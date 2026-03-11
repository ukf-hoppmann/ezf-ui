/**
 * Root layout component for the detail view.
 *
 * This component sets up the sidebar navigation and renders the main content area.
 * It defines the sidebar elements and passes them to the `SidebarRootLayout` component.
 *
 * @returns The root layout for the detail view, including sidebar navigation.
 */
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { ElementToRender } from '../../../Basics/BasicElements/SidebarLayout/SideBar';
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarLayout/SidebarRootLayout";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";



export default function DetailViewRootLayout() {

    // collection of all elements for the sidebar
    const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {
        return [
            {
                itemText: "Process Manager",
                icon: AccountTreeIcon,
                component: () => <ProcessManagerMainView setHeaderView={setHeaderView} />
            }
        ];
    };


    return(
        <SidebarRootLayout sidebarElements={sidebarElements} />
    )


}

