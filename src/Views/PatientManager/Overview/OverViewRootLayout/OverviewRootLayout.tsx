import { AccountTree, Groups } from "@mui/icons-material";
import React from "react";
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarLayout/SidebarRootLayout";
import PatientOverviewMainView from "../PatientOverview/PatientOverviewMainView";
import ProcessOverviewMainView from "../ProcessOverview/ProcessOverviewMainView";
import { ElementToRender } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { useTranslation } from "react-i18next";





export default function OverviewMainView() {
    return(
        <SidebarRootLayout sidebarElements={sidebarElements}/>
    )
}





const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {

    const {t} = useTranslation()

    return [
        {
            elementId: "1",
            itemText: t('overviewView.sideNavigation.patients'),
            icon: Groups,
            component: () => <PatientOverviewMainView setHeaderView={setHeaderView} />
        },
        {
            elementId: "2",
            itemText: t('overviewView.sideNavigation.processes'),
            icon: AccountTree,
            component: () => <ProcessOverviewMainView setHeaderView={setHeaderView} />
        },
    ];
};