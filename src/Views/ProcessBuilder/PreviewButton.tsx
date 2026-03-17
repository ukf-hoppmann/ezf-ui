import { Button } from "@mui/material";
import { usePreviewContext } from "./ProcessBuilderContext";


    export function PreviewTemplateButton() {

    const {isPreview, setIsPreview} = usePreviewContext()

    return (
            
        <Button
            variant={isPreview ? "contained" : "outlined"}
            color="primary"
            fullWidth
            children={
                isPreview ? "Edit" : "Preview"
            }
            onClick={() => setIsPreview(!isPreview)}
        />
    )


}
