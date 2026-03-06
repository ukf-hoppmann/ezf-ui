import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import logger from "../../../../General/Logging/logger";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
// import { useLazyGetPatientListByProcessQuery, useLazyGetPatientListByProcessRowCountQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { useLazyGetProcessViewCountQuery, useLazyGetProcessViewQuery } from "../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import { routeInformations } from "../../../Basics/Navigation/Routes";
import prepareColumnDefinitions from "./PrepareColumnDefinitions";
import ProcessOverviewHeader from "./ProcessOverviewHeader";



export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    // const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    // const [fetchRowsWithParamsQuery] = useLazyGetPatientListByProcessQuery()
    const [fetchRowCountQuery] = useLazyGetProcessViewCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetProcessViewQuery()
    const [formsToHide, setFormsToHide] = useState<Set<string>>(new Set())
    const [template,  setTemplate] = useState<IProcess>()
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    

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


    const setNextPatient = (nextPat: IPatientCore | undefined) => {
        
        logger({
            logLevel: "debug",
            element: "Process_Overview_table",
            action: "Changing patient.",
            message: `Changing current patient to ${nextPat ? nextPat.primary_hospital_id : 'undefined'}.`
        })
        nextPat ? dispatch(setCurPatient(nextPat)) : '';
      }

    const onRowClicked = (row: { patient: IPatientCore, fieldsByForm: any[]}) => {
        setNextPatient(row.patient);
    }
    
    
    const onRowDoubleClicked = () => {
        navigate('/' + routeInformations.singlePatient.path);
    }



    return(
        template?.process_id ?
        <BaseTable
            key={template.process_id}
            colDefs={prepareColumnDefinitions({ template, formsToHide })}
            fetchRowCountQuery={fetchRowCountQuery}
            fetchRowsWithParamsQuery={fetchRowsWithParamsQuery}
            searchPrefix={"pid=" + template?.process_id}
            onRowClicked={onRowClicked}
            onRowDoubleClicked={onRowDoubleClicked}
        />
        : null
    )



}