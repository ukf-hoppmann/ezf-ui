import { useEffect, useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useLazyGetPatientListByProcessQuery, useLazyGetPatientListByProcessRowCountQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable from "../../../Basics/BasicElements/BaseTable/BaseTable";
import prepareColumnDefinitions from "./PrepareColumnDefinitions";
import ProcessOverviewHeader from "./ProcessOverviewHeader";
import { ISidebarInjections } from "../../../Basics/BasicElements/SidebarLayout/SideBar";
import postLog from "../../../../General/Logging/logger";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useNavigate } from "react-router";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { routeInformations } from "../../../Basics/Navigation/Routes";



export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListByProcessQuery()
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
        postLog({
          logLevel: "debug",
          screen: true,
          logInfo: {
            aria_label: "Process_Overview_table",
            message: "Changing patient to " + (nextPat ? nextPat.primary_hospital_id : 'undefined'),
          }
    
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