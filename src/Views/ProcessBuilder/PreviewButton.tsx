import { Button } from "@mui/material";
import { useProcessBuilderContext } from "./ProcessBuilderContext";


    export function PreviewTemplateButton() {

    const {isPreview, setIsPreview} = useProcessBuilderContext()

    return (
            
        <Button
            variant={isPreview ? "contained" : "outlined"}
            color="primary"
            fullWidth
            children={
                isPreview ? "Edit" : "Preview"
            }
            onClick={() => {
                console.log("Setting preview", !isPreview);
                
                setIsPreview(!isPreview)
            }}
        />
    )


}
