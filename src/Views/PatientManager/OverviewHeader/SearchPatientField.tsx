import { Autocomplete, IconButton, Stack, TextField } from "@mui/material";
import { Identifier, PatientCore } from "../../../Redux/Entities/CorePatientEntities";
import { useGetPatientListQuery } from "../../../Redux/PatientManager/PatientManagerApi";
import { useEffect, useState } from "react";
import { RefreshOutlined } from "@mui/icons-material";
import { useAppDispatch } from "../../../Redux/General/GetSelectors";
import { setCurPiz } from "../../../Redux/PatientManager/PatientManagerSlice";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/ReduxStore";




interface SelectionOption {
    piz: string
    label: string
}

export default function SearchPatientField() {
    const {data: patientList} = useGetPatientListQuery()
    const [selectionList, setSelectionList] = useState<SelectionOption[]>([])
    const [selectedPatient, setSelectedPatient] = useState<SelectionOption>({piz: "", label: ""})
    const dispatch = useAppDispatch()


    useEffect(() => {
        if (patientList){
            setSelectionList(filterList({patientList: patientList, searchString: ""}))
        }

    }, [patientList])



    return (
        <Stack sx={{width: 300}} direction="row" spacing={1}>
            <IconButton
                onClick={() => {
                    dispatch(setCurPiz(selectedPatient.piz))
                    
                }}
                sx={{width: "10%"}}
            >
                <RefreshOutlined />
            </IconButton>
            <Autocomplete
            sx={{width: "80%"}}
            freeSolo
            filterOptions={x => x}
            options={selectionList}

            renderInput={(params) => 
                <TextField 
                    {...params} 
                    label="Search by id, first name or last name" 
                    size="small"
                    variant="standard"
                    // value={selectedPatient ? selectedPatient : {piz: "asdfasdf", label: "BLUBBER"}}
                /> }

            onChange={(_, value) => {
                if (value) {
                    if (typeof value === 'object' && value !== null) {
                        setSelectedPatient(value)
                    }
                }
            }}


            onInputChange={(_,value) => {
                if (patientList) {
                    setSelectionList(filterList({patientList: patientList, searchString: value}))
                }
            }}
            >
            </Autocomplete>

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
            return ({piz: getPiz(element.identifiers), label: element.first_name + " " + element.last_name})
        return undefined
    }).filter((element): element is SelectionOption => element !== undefined)

    return filteredList
}





function getPiz(identifier: Identifier[]): string {
    const piz = identifier.find(element => {
        if (element.type == "piz")
            return element.value
    })
    return piz? piz.value : ""
}
