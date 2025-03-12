import { useGetPatientListQuery, useGetTestQuery } from "../Redux/PatientManager/PatientManagerApi";
import { PatientCore } from "../Redux/Entities/CorePatientEntities";
import { TextField } from "@mui/material";


function TestView() {


    const { data: testData } = useGetTestQuery();
    // useEffect(() => {
    //     if(testData)
    //     console.log(testData);
    // }, [testData])


    const{data: patientData} = useGetPatientListQuery();
    // useEffect(() => {
    //     if(patientData)
    //     console.log(patientData[0].first_name);
    // }, [patientData])



    const createTextField = patientData?.map((element: PatientCore) => {
        return (
            <>
                <TextField
                    key={element.first_name}
                    value={element.first_name}
                    sx={{background: "white"}}
                >
                </TextField>

                <TextField 
                    key={element.last_name}
                    value={element.last_name}
                    sx={{background: "white"}}
                />
                <br />
            </>


        )
    }) 


    return (
        <div>
            <h1>TestView</h1>
            {createTextField}
        </div>
    )
}



export default TestView;