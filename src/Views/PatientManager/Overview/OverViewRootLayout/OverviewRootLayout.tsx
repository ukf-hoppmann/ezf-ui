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
}