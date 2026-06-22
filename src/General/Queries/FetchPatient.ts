import { useLazyGetPatientListWithParametersQuery } from "../../Redux/Api/PatientManager/PatientManagerApi";
import { IPatientCore } from "../../Redux/Entities/CorePatientEntities";


/**
 * Fetch a patient by their PIZ (Patient Identification Number).
 * @param piz The PIZ of the patient to fetch.
 * @param fetchPatientListWithQuery The function to call to fetch the patient list.
 * @returns The patient data if found, or undefined.
 */
export function useGetPatientById() {
    const [getPatientListWithParameters] = useLazyGetPatientListWithParametersQuery()

    async function getPatientById(piz: string) {
        let queryParam = "table=patients"
        queryParam += "&filtercols=[primary_hospital_id]"
        queryParam += "&primary_hospital_id=equals+" + piz
    
        const newPat: IPatientCore | undefined = await getPatientListWithParameters(queryParam)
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







// export async function getPatientById(
//     piz: string,
//     getPatientListWithParameters: (queryParams: string) => Promise<any>
// ) {

//     // const queryParam = "table=patients&filtercols=[primary_hospital_id]&primary_hospital_id=equals+" + piz
//     let queryParam = "table=patients"
//     queryParam += "&filtercols=[primary_hospital_id]"
//     queryParam += "&primary_hospital_id=equals+" + piz
    
    
//     const newPat: IPatientCore | undefined = await getPatientListWithParameters(queryParam)
//         .then(
//             (response) => {
//                 console.log(response);
                
//                 if (response.data && response.data.length > 0) {
//                     return response.data[0];
//                 }
//             }
//         )

//     return newPat;
// }