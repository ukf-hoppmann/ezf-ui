import { AccountTree, Groups } from "@mui/icons-material";
import React from "react";
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarLayout/SidebarRootLayout";
import PatientOverviewMainView from "../PatientOverview/PatientOverviewMainView";
import ProcessOverviewMainView from "../ProcessOverview/ProcessOverviewMainView";
import { ElementToRender } from "../../../Basics/BasicElements/SidebarLayout/SideBar";





export default function OverviewMainView() {
    return(
        <SidebarRootLayout sidebarElements={sidebarElements}/>
    )
}





const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {
    return [
        {
            itemText: "Patient Overview",
            icon: Groups,
            component: () => <PatientOverviewMainView setHeaderView={setHeaderView} />
        },
        {
            itemText: "Process Overview",
            icon: AccountTree,
            component: () => <ProcessOverviewMainView setHeaderView={setHeaderView} />
        },
    ];
};