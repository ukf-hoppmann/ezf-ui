import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { IIdentifier, IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { useAppDispatch } from "../../../../../Redux/ReduxStore";
import { setCurPatient } from "../../../../../Redux/PatientManager/PatientManagerSlice";
import { useGetPatientListWithParametersQuery } from "../../../../../Redux/PatientManager/PatientManagerApi";
// import { useGetPatientListQuery } from "../../../../../Redux/PatientManager/PatientManagerApi";





interface SelectionOption {
    piz: string
    label: string
    data: IPatientCore
}

export default function SearchPatientField() {
    // const {data: patientList} = useGetPatientListQuery()
    const {data: patientList} = useGetPatientListWithParametersQuery("")
    const [selectionList, setSelectionList] = useState<SelectionOption[]>([])
    const dispatch = useAppDispatch()


    useEffect(() => {
        if (patientList){
            setSelectionList(filterList({patientList: patientList, searchString: ""}))
        }

    }, [patientList])


    const handleSelctionAction = (selectedPatient: SelectionOption) => {
        if (selectedPatient && selectedPatient.data){
            dispatch(setCurPatient(selectedPatient.data))
        }
    }



    return (
            <Autocomplete
            fullWidth
            freeSolo
            filterOptions={x => x}
            options={selectionList}
            isOptionEqualToValue={(option, value) => option.piz === value.piz}
            getOptionKey={(option: string | SelectionOption) => typeof option === 'object' && option !== null ? option.piz : option}

            renderInput={(params) => 
                <TextField 
                    {...params} 
                    label="Search by first, or last name or identifier" 
                    size="small"
                    variant="standard"
                /> }

            onChange={(_, value) => {
                
                if (value) {
                    if (typeof value === 'object' && value !== null) {
                        handleSelctionAction(value)
                    }
                }
            }}


            onInputChange={(_,value) => {
                if (patientList) {
                    setSelectionList(filterList({patientList: patientList, searchString: value}))
                }
            }}
            />
    )
}




interface searchPatientProps {
    patientList: IPatientCore[]
    searchString: string
}

export function filterList(props: searchPatientProps): SelectionOption[] {
    const {
        patientList,
        searchString
    } = props

    function identifierHasEntry(identifyerList: IIdentifier[], searchString: string) {
        let hasEntry = false
        identifyerList.map(entry => {
            if (entry.value.includes(searchString)) 
                hasEntry = true
        })
        return hasEntry
    }


    let filteredList: SelectionOption[] = patientList.map((element) => {
        const isFirstName = element.first_name.toLowerCase().includes(searchString.toLowerCase())
        const isLastName = element.last_name.toLowerCase().includes(searchString.toLowerCase())
        const isIdentifyer = identifierHasEntry(element.identifiers, searchString)
        const isPrimHospId = element.primary_hospital_id.includes(searchString)

        if (isFirstName || isLastName || isIdentifyer || isPrimHospId)
            return ({piz: element.primary_hospital_id, label: element.first_name + " " + element.last_name, data: element})
        return undefined
    }).filter((element): element is SelectionOption => element !== undefined)
    
    return filteredList
}





