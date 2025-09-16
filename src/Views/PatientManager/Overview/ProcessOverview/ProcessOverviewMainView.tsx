import { useEffect, useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useLazyGetPatientListByProcessQuery, useLazyGetPatientListByProcessRowCountQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import prepareColumnDefinitions from "./PrepareColumnDefinitions";
import ProcessOverviewHeader from "./ProcessOverviewHeader";




export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListByProcessQuery()
    const [template,  setTemplate] = useState<IProcess>()

    useEffect(() => {
        setHeaderView(<ProcessOverviewHeader setTemplate={setTemplate} />)
    }, [setHeaderView])

    return(
        template?.process_id ?
        <BaseTable
            key={template.process_id}
            colDefs={prepareColumnDefinitions({ template })}
            fetchRowCountQuery={fetchRowCountQuery}
            fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
            searchPrefix={"pid=" + template?.process_id}
        />
        : null
    )



}