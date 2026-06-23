import { useLazyGetPatientListWithParametersQuery } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IPatientCore } from "../../Redux/Entities/CorePatientEntities";
import { FieldTypes } from "../../Redux/Entities/ProcessManagerEntities";
import { buildJsonFilterUrl, FilterColumnDefinition } from "../../Views/Basics/BasicElements/BaseTable/Filter/TableFilterJsonBuilder";


/**
 * Fetch a patient by their PIZ (Patient Identification Number).
 * @param piz The PIZ of the patient to fetch.
 * @param fetchPatientListWithQuery The function to call to fetch the patient list.
 * @returns The patient data if found, or undefined.
 */
export function useGetPatientById() {
    const [getPatientListWithParameters] = useLazyGetPatientListWithParametersQuery()



    





    async function getPatientById(piz: string) {


        const searchColumn: FilterColumnDefinition[] = [
            {
                columnId: "primary_hospital_id",
                queryType: "name",
                queryTable: "patients",
                queryPivot: 'primary_hospital_id',
                backendFieldType: FieldTypes.String
            }
        ]

        const filterUriString = buildJsonFilterUrl({
            tableParam: "table=patients",
            filtersByColumnId: {
                primary_hospital_id: {type: "contains", filter: piz}
            },
            columns: searchColumn,
            sorts: []
        })
    
        const newPat: IPatientCore | undefined = await getPatientListWithParameters(filterUriString)
            .then(
                (response) => {
                    console.log(response);
                    
                    if (response.data && response.data.length > 0) {
                        return response.data[0];
                    }
                }
            )
    
        return newPat;
    }

    return {
        getPatientById
    }
}
