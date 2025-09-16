import { Button, Grid2 } from "@mui/material";
import { useEffect } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { useLazyGetPatientListByProcessQuery } from "../../../../Redux/PatientManager/PatientManagerApi";
import ProcessTemplateLoader from "../../../Basics/FunctionalElements/TemplateLoader";



interface ProcessOverviewHeaderProps{
    setTemplate: (template: IProcess) => void
}


export default function({setTemplate}: ProcessOverviewHeaderProps) {

    return (
        <Grid2 container spacing={1} sx={{m: 1}}>

            <Grid2 
                children={
                    <ProcessTemplateLoader 
                    setProcessTemplate={setTemplate}
                    fullTemplate={true}
                    buttonName="Choose Process"
                    />
                }
            />

            <Grid2 
                children={<TestButton />}
            />
            

        </Grid2>
        
    )

}


function TestButton() {

    const [getData, {data}] = useLazyGetPatientListByProcessQuery()
    const buttonClick = () => {
        // getData('?query=pid%3D579a4f19-f100-4ebf-8ef4-12e14096f70c')
        getData('?query=pid%3D579a4f19-f100-4ebf-8ef4-12e14096f70c%26startrow%3D0%26endrow%3D100')
        // getData('?query=pid%3D579a4f19-f100-4ebf-8ef4-12e14096f70c').then((response) => {
        //     console.clear()
        //     console.log(response.data);
            
        // });
    }

    useEffect(() => {
        if(data){
            console.log("HI THERE");
            console.log(data);
            
        }
    }, [data])

    return(
        <Button
            children={'Test Button'}
            onClick={buttonClick}
        />
    )
}