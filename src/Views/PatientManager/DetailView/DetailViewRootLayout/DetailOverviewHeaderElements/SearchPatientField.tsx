import { Autocomplete, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useGetPatientListWithParametersQuery, useLazyGetPatientViewQuery } from "../../../../../Redux/Api/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../../Redux/Api/PatientManager/PatientManagerSlice";
import { IPatientCore } from "../../../../../Redux/Entities/CorePatientEntities";
import { FieldTypes } from "../../../../../Redux/Entities/ProcessManagerEntities";
import { useAppDispatch } from "../../../../../Redux/ReduxStore";
import { SeleniumIds } from "../../../../../Tests/Selenium/GeneralHelper/SeleniumIds";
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
            dispatch(setCurPatient({patient: selectedPatient.data, isNew: false}))
        }
    }


    const handleSelectionActionQuery = (searchString: string) => {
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
            filtersByColumnId: {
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

            /** Defines the options for rendering */
            renderOption={(props, option) => {
                const {key, ...optionsProps} = props

                return(
                    <li 
                        key={key}
                        {...optionsProps}
                        data-seleniumtestid={`${SeleniumIds.process.headerPatientSearchField}-${option.piz}`}
                        children={option.label}
                    />
                )
            }}

            /** Defines how the selection fields are rendered */
            renderInput={({ slotProps, ...params }) =>
                <TextField
                    {...params}
                    slotProps={{
                        ...slotProps,
                        htmlInput: {
                            ...slotProps?.htmlInput,
                            'data-seleniumtestid': SeleniumIds.process.headerPatientSearchField,
                        },
                    }}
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



