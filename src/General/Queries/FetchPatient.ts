import { useLazyGetPatientListWithParametersQuery } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IPatientCore } from "../../Redux/Entities/CorePatientEntities";
import { FieldTypes } from "../../Redux/Entities/ProcessManagerEntities";
import { buildJsonFilterUrl, FilterColumnDefinition } from "../../Views/Basics/BasicElements/BaseTable/Filter/TableFilterJsonBuilder";


/**
 * Hook to fetch a patient by their primary hospital ID (PIZ).
 * @returns Object containing getPatientById function
 */
export function useGetPatientById() {
    const [getPatientListWithParameters] = useLazyGetPatientListWithParametersQuery()

    /**
     * Fetches a patient from the backend by their primary hospital ID.
     * @param piz The primary hospital ID (PIZ) to search for
     * @returns The first matching patient, or undefined if not found
     */
    async function getPatientById(piz: string) {
        // Build filter configuration for primary_hospital_id column
        const searchColumn: FilterColumnDefinition[] = [
            {
                columnId: "primary_hospital_id",
                queryType: "name",
                queryTable: "patients",
                queryPivot: 'primary_hospital_id',
                backendFieldType: FieldTypes.String
            }
        ]

        // Construct filter URL with "contains" match on the PIZ
        const filterUriString = buildJsonFilterUrl({
            tableParam: "table=patients",
            filtersByColumnId: {
                primary_hospital_id: {type: "contains", filter: piz}
            },
            columns: searchColumn,
            sorts: []
        })
    
        // Execute query and return first patient result if available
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
