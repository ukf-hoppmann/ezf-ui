import { useEffect, useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useLazyGetPatientListByProcessQuery, useLazyGetPatientListByProcessRowCountQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import prepareColumnDefinitions from "./PrepareColumnDefinitions";
import ProcessOverviewHeader from "./ProcessOverviewHeader";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";



export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListByProcessQuery()
    const [formsToHide, setFormsToHide] = useState<Set<string>>(new Set())
    const [template,  setTemplate] = useState<IProcess>()

    const changeHiddenFormSet = (formId: string, selected: boolean) => {
        setFormsToHide(prev => {
            const next = new Set(prev)
            if (selected) {
                next.delete(formId)
            } else {
                next.add(formId)
            }
            return next
        })
    }

    useEffect(() => {
        setHeaderView(<ProcessOverviewHeader 
            setTemplate={setTemplate} 
            processTemplate={template} 
            changeHiddenFormSet={changeHiddenFormSet}
        />)
    }, [setHeaderView, template])


    return(
        template?.process_id ?
        <BaseTable
            key={template.process_id}
            colDefs={prepareColumnDefinitions({ template, formsToHide })}
            fetchRowCountQuery={fetchRowCountQuery}
            fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
            searchPrefix={"pid=" + template?.process_id}
        />
        : null
    )



}