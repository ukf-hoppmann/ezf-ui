import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useGetPatientListWithParametersQuery, useLazyGetPatientViewQuery } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { useAppDispatch } from "../../../../../Redux/ReduxStore";
import { useTranslation } from "react-i18next";
import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { buildJsonFilterUrl, FilterColumnDefinition } from "../../../../Basics/BasicElements/BaseTable/Filter/TableFilterJsonBuilder";



interface SelectionOption {
    piz: string
    label: string
    data: IPatientCore
}



export default function SearchPatientField() {
    const { t } = useTranslation();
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
        // const firstnameColumn: Column = { "type": "name", "table": "patients", "pivot": "first_name", "expression": "contains+" + searchString }
        // const lastNameColumn: Column = { "type": "name", "table": "patients", "pivot": "last_name", "expression": "contains+" + searchString }
        // const pizColumn: Column = { "type": "name", "table": "patients", "pivot": "primary_hospital_id", "expression": "contains+" + searchString }
        const patientSearchFilterColumns: FilterColumnDefinition[] = [
            {
                columnId: "first_name",
                queryType: "name",
                queryTable: "patients",
                queryPivot: "first_name",
                backendFieldType: FieldTypes.String,
            },
            {
                columnId: "last_name",
                queryType: "name",
                queryTable: "patients",
                queryPivot: "last_name",
                backendFieldType: FieldTypes.String,
            },
            {
                columnId: "primary_hospital_id",
                queryType: "name",
                queryTable: "patients",
                queryPivot: "primary_hospital_id",
                backendFieldType: FieldTypes.String,
            },
            ];


        const filterURIString = buildJsonFilterUrl({
            tableParam: "table=patients",
            filters: {
                first_name: { type: "contains", filter: searchString },
                last_name: { type: "contains", filter: searchString },
                primary_hospital_id: { type: "contains", filter: searchString },
            },
            filterConjunctions: ["OR", "OR"],
            sorts: [],
            rows: {
                startRow: 0,
                endRow: 100
            },
            columns: patientSearchFilterColumns
        })


        fetchRowsWithParamsQuery(filterURIString).unwrap().then((response: any) => {
            response = response || []
            return setSelectionList(
                response.map((element: any) => {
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
            filterOptions={x => x}
            options={selectionList}
            isOptionEqualToValue={(option, value) => option.piz === value.piz}
            getOptionKey={(option: string | SelectionOption) => typeof option === 'object' && option !== null ? option.piz : option}

            renderInput={(params) =>
                <TextField
                    {...params}
                    label={t("general.smallElements.searchPatient")}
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



