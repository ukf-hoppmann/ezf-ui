import { useEffect, useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useLazyGetPatientListByProcessQuery, useLazyGetPatientListByProcessRowCountQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import BaseTable, { ColDef } from "../../../Basics/BasicElements/BaseTable/BaseTable";
import { ISidebarInjections } from "../../../Basics/BasicElements/SideBar";
import ProcessOverviewHeader from "./ProcessOverviewHeader";
import prepareColumnDefinitions from "./PrepareColumnDefinitions";




export default function ProcessOverviewMainView( {setHeaderView}: ISidebarInjections) {


    const [fetchRowCountQuery] = useLazyGetPatientListByProcessRowCountQuery()
    const [fetchRowsWithParamsQuery] = useLazyGetPatientListByProcessQuery()
    const [template,  setTemplate] = useState<IProcess>()

    useEffect(() => {
        setHeaderView(<ProcessOverviewHeader setTemplate={setTemplate} />)
    }, [setHeaderView])



    // useEffect(() => {
    //     // console.log("Changing Template", template);
    //     if (template){
    //         PrepareTableHeader({ template })
    //     }
    // }, [template])

    useEffect(() => {
        // console.log("Changing Template", template);
        if (template){
        }
    }, [template])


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


const getColDefs = () => {
    return [
      {
        headerName: 'PIZ',
        field: 'patient.primary_hospital_id',
        filter: true,
        filterParams: { buttons: ['apply', 'reset'] },
      },
    ] as ColDef[];
}




// const getColDefs = () => {
//     return [
//         {
//         headerName: '',
//         field: '',
//         cellRenderer: () => <Button children={<Edit />} />,
//         resizable: false,
//         minWidth: 65,
//         maxWidth: 65,
//         },
//         {
//         headerName: 'PIZ', field: 'primary_hospital_id',
//         filter: true, filterParams: { buttons: ['apply', 'reset'] }
//         },
//         {
//         headerName: 'First Name', field: 'first_name',
//         filter: true, filterParams: { buttons: ['apply', 'reset' ] }
//         },
//         {
//         headerName: 'Last Name', field: 'last_name',
//         filter: true, filterParams: { buttons: ['apply', 'reset'] }
//         },
//         {
//         headerName: 'Date of Birth', field: 'birth_date',
//         filter: true, filterParams: { buttons: ['apply', 'reset'] }
//         },
//         {
//         headerName: 'Sex', field: 'sex',
//         filter: true, filterParams: { buttons: ['apply', 'reset'] }
//         },
//         {
//         headerName: 'Random', field: 'sex',
//         filter: true, filterParams: { buttons: ['apply', 'reset'] }
//         },
//     ] as ColDef[]
// }
