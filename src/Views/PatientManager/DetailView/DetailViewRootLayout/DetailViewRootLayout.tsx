import AccountTreeIcon from '@mui/icons-material/AccountTree';
import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { IPatientCore } from "../../../../Redux/Entities/CorePatientEntities";
import { useLazyGetPatientListWithParametersQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import { setCurPatient } from "../../../../Redux/PatientManager/PatientManagerSlice";
import { useAppDispatch } from "../../../../Redux/ReduxStore";
import { ElementToRender } from "../../../Basics/BasicElements/SideBar";
import SidebarRootLayout from "../../../Basics/BasicElements/SidebarRootLayout";
import ProcessManagerMainView from "../ProcessManager/ProcessManagerMainView";


export default function DetailViewRootLayout() {

    // Enable URL search params
    // These search parameters then allow us to fetch the patient data based on the selected piz.
    // This is meant as entry point for external tools
    const dispatch = useAppDispatch();
    const [fetchPatientListWithQuery] = useLazyGetPatientListWithParametersQuery()
    

    const [searchParams] = useSearchParams();
    const paramPiz = searchParams.get("piz");

    useEffect(() => {
        if (paramPiz) {
           getPatientById(paramPiz, fetchPatientListWithQuery).then((newPatient) => {
                if (newPatient) {
                    dispatch(setCurPatient(newPatient));
                }
            });
        }
    }, [paramPiz])





    // collection of all elements for the sidebar
    const sidebarElements = (setHeaderView: (header: React.ReactNode) => void): ElementToRender[] => {
        return [
            {
                itemText: "Patient Overview",
                icon: AccountTreeIcon,
                component: () => <ProcessManagerMainView setHeaderView={setHeaderView} />
            }
        ];
    };


    return(
        <SidebarRootLayout sidebarElements={sidebarElements} />
    )


}



/**
 * Fetch a patient by their PIZ (Patient Identification Number).
 * @param piz The PIZ of the patient to fetch.
 * @param fetchPatientListWithQuery The function to call to fetch the patient list.
 * @returns The patient data if found, or undefined.
 */
async function getPatientById(
    piz: string,
    fetchPatientListWithQuery: (queryParams: string) => Promise<any>
) {

    const queryParam = "table=patients&filtercols=[primary_hospital_id]&primary_hospital_id=equals+" + piz
    const queryEncoded = encodeURIComponent(queryParam)

    const newPat: IPatientCore | undefined = await fetchPatientListWithQuery("?query=" + queryEncoded)
        .then(
            (response) => {
                if (response.data && response.data.length > 0) {
                    return response.data[0];
                }
            }
        )

    return newPat;
}