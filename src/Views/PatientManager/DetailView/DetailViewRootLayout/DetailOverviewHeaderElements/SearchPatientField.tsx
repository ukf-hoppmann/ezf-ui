import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { useAppDispatch } from "../../../../../Redux/ReduxStore";
import { setCurPatient } from "../../../../../Redux/PatientManager/PatientManagerSlice";
import { useGetPatientListWithParametersQuery, useLazyGetPatientViewQuery } from "../../../../../Redux/PatientManager/PatientManagerApi";
import { createTableFilterQueryObject, tableFilterQueryObjectToString } from "../../../../Basics/BasicElements/BaseTable/JsonFilterBuilder";
import { Filtering, Column, Startrow, Endrow } from "../../../../../Redux/Entities/FilterInterface"
// import { useGetPatientListQuery } from "../../../../../Redux/PatientManager/PatientManagerApi";





interface SelectionOption {
    piz: string
    label: string
    data: IPatientCore
}

export default function SearchPatientField() {
    const { data: patientList } = useGetPatientListWithParametersQuery("")
    const [fetchRowsWithParamsQuery] = useLazyGetPatientViewQuery()
    const [selectionList, setSelectionList] = useState<SelectionOption[]>([])
    const dispatch = useAppDispatch()


    useEffect(() => {
        if (patientList) {
            setSelectionList(filterList({ patientList: patientList, searchString: "" }))
        }

    }, [patientList])


    const handleSelctionAction = (selectedPatient: SelectionOption) => {
        if (selectedPatient && selectedPatient.data) {
            dispatch(setCurPatient(selectedPatient.data))
        }
    }


    const handleSelectionActionQuery = (searchString: string) => {

        var firstnameColumn: Column = { "type": "name", "table": "patients", "pivot": "first_name", "expression": "contains+" + searchString }
        var lastNameColumn: Column = { "type": "name", "table": "patients", "pivot": "last_name", "expression": "contains+" + searchString }
        var pizColumn: Column = { "type": "name", "table": "patients", "pivot": "primary_hospital_id", "expression": "contains+" + searchString }

        var filtering: Filtering = {
            type: "object",
            description: "",
            conjunctions: ["OR", "OR"],
            columns: [firstnameColumn, lastNameColumn, pizColumn]
        }

        var endRow: Endrow = { "type": "integer", "description": "", "maximum": 100 }
        var startRow: Startrow = { "type": "integer", "description": "", "minimum": 0 }
        var filterURIString = tableFilterQueryObjectToString(
            createTableFilterQueryObject(null, filtering, endRow, startRow),
            "",
            "table=patients"
        )
        fetchRowsWithParamsQuery(filterURIString).unwrap().then((response) => {
            console.log("Fetched Data", response);
            return setSelectionList(
                response.map((element) => {
                    return ({
                        piz: element.primary_hospital_id,
                        label: element.first_name + " " + element.last_name,
                        data: element
                    })
                }))
        });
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
                />}

            onChange={(_, value) => {

                if (value) {
                    if (typeof value === 'object' && value !== null) {
                        handleSelctionAction(value)
                    }
                }
            }}


            onInputChange={(_, value) => {
                handleSelectionActionQuery(value)
                if (patientList) {
                    handleSelectionActionQuery(value)
                    // setSelectionList(filterList({ patientList: patientList, searchString: value }))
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
        patientList
    } = props

    let filteredList: SelectionOption[] = patientList.map((element) => {
        return ({ piz: element.primary_hospital_id, label: element.first_name + " " + element.last_name, data: element })
    }).filter((element): element is SelectionOption => element !== undefined)

    return filteredList
}



