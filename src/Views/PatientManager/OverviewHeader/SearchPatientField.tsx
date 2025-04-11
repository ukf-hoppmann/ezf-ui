import { Autocomplete, Stack, TextField } from "@mui/material";
import { Identifier, PatientCore } from "../../../Redux/Entities/CorePatientEntities";
import { useGetPatientListQuery } from "../../../Redux/PatientManager/PatientManagerApi";
import { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../../Redux/General/GetSelectors";
import { getCurPiz, setCurPatient } from "../../../Redux/PatientManager/PatientManagerSlice";
import { extractPizFromPatientCore } from "../../../Redux/General/Helper/HelperFunctions";
import { useSelector } from "react-redux";





interface SelectionOption {
    piz: string
    label: string
    data: PatientCore
}

export default function SearchPatientField() {
    const {data: patientList} = useGetPatientListQuery()
    const curPiz = useSelector(getCurPiz)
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
        <Stack sx={{width: 300}} direction="row" spacing={1} >
            <Autocomplete
            sx={{width: "80%"}}
            freeSolo
            filterOptions={x => x}
            options={selectionList}

            value={selectionList.find(element => element.piz == curPiz)}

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

        </Stack>
    )
}




interface searchPatientProps {
    patientList: PatientCore[]
    searchString: string
}

export function filterList(props: searchPatientProps): SelectionOption[] {
    const {
        patientList,
        searchString
    } = props

    function identifierHasEntry(identifyerList: Identifier[], searchString: string) {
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

        if (isFirstName || isLastName || isIdentifyer)
            return ({piz: extractPizFromPatientCore(element), label: element.first_name + " " + element.last_name, data: element})
        return undefined
    }).filter((element): element is SelectionOption => element !== undefined)
    
    console.log(filteredList);
    
    return filteredList
}





