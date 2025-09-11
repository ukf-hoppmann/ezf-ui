import { Groups } from "@mui/icons-material";
import React from "react";
import { ElementToRender } from "../../../Basics/BasicElements/SideBar";
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarRootLayout";
import PatientOverviewMainView from "../PatientOverview/PatientOverviewMainView";





export default function OverviewMainView() {
    

const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {
    return [
        {
            itemText: "Patient Overview",
            icon: Groups,
            component: () => <PatientOverviewMainView setHeaderView={setHeaderView} />
        }
    ];
};

    return(
        <SidebarRootLayout sidebarElements={sidebarElements}/>
    )


    // const [currentBodyView, setCurrentBodyView] = useState<React.ReactNode>()
    // const [headerView, setHeaderView] = useState<React.ReactNode>(null)
    
    // const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {
    //     return [
    //         {
    //             itemText: "Patient Overview",
    //             icon: Groups,
    //             component: () => <PatientOverviewMainView setHeaderView={setHeaderView} />
    //         }
    //     ];
    // };


    // return (
    //     <Stack
    //         spacing={1}
    //         justifyContent='center'
    //         aria-label="General Overview Main View Stack"
    //     >

    //         <HeaderElement view={headerView}/>
            
    //         <Grid2
    //             container
    //             spacing={1}
    //         >

    //             <Grid2
    //                 size={2}
    //                 children={
    //                     <SideBar 
    //                         elementsToRender={sidebarElements(setHeaderView)}
    //                         setCurrentView={setCurrentBodyView}
    //                         currentView={currentBodyView}
    //                     />
    //                 }
    //             />

    //             <Grid2 
    //                 children={<Divider orientation="vertical"/>}
    //             />

    //             <Grid2 
    //                 size='grow'
    //                 children={
    //                      currentBodyView
    //                 }
    //             />


    //         </Grid2>
            

    //     </Stack>
    // )


}