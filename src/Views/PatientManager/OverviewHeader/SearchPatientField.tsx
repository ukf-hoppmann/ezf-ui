import { Autocomplete, IconButton, Stack, TextField } from "@mui/material";
import { Identifier, PatientCore } from "../../../Redux/Entities/CorePatientEntities";
import { useGetPatientListQuery } from "../../../Redux/PatientManager/PatientManagerApi";
import { useSelector } from "react-redux";
import { RootState } from "../../../Redux/ReduxStore";
import { useEffect, useState } from "react";
import { Search } from "@mui/icons-material";




interface SelectionOption {
    piz: string
    label: string
}

export default function SearchPatientField() {
    const {data: patientList} = useGetPatientListQuery()
    const [selectionList, setSelectionList] = useState<SelectionOption[]>([])
    const [selectedPatient, setSelectedPatient] = useState<SelectionOption | null>(null)
    const curPiz = useSelector((state: RootState) => state.patientManager.curPiz)

    useEffect(() => {
        if (patientList != null){
            const newList = filterList({patientList: patientList, searchString: ""})
            console.log("HI")
            console.log(newList)
            setSelectionList(newList)

            // setSelectionList(filterList({patientList: patientList, searchString: ""}))
        }
        console.log(selectionList)

    }, [patientList])

    
    
    useEffect(() => {

        selectionList.forEach(element => console.log(element.piz))
        if (curPiz != null) {
            console.log(curPiz)
            const curPat = selectionList.find(element => element.piz === curPiz)
            if (curPat != undefined)
                setSelectedPatient(curPat)
        }
    }, [curPiz])
    
    
    // useEffect(() => {
    //     console.log(selectedPatient)
    // }, [selectedPatient])

    return (
        <Stack sx={{width: 300}} direction="row" spacing={1}>
            <IconButton
                onClick={() => console.log(selectedPatient)}
                sx={{width: "10%"}}
            >
                <Search />
            </IconButton>
            <Autocomplete
            sx={{width: "80%"}}
            freeSolo
            filterOptions={x => x}
            // value={selectedPatient ? selectedPatient.label : ""}
            options={selectionList}

            renderInput={(params) => 
                <TextField 
                    {...params} 
                    label="Search by id, first name or last name" 
                    size="small"
                    variant="standard"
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
