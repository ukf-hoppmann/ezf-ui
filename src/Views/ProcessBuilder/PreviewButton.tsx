import { Button } from "@mui/material";



interface IPreviewTemplateButtonProps {
    isPreview: boolean;
    setIsPreview: (isPreview: boolean) => void;
}

export function PreviewTemplateButton({isPreview, setIsPreview}: IPreviewTemplateButtonProps) {



    return (
            
        <Button
            variant={isPreview ? "contained" : "outlined"}
            color="primary"
            fullWidth
            children={
                isPreview ? "Preview" : "Edit"
            }
            onClick={() => setIsPreview(!isPreview)}
        />
    )


}

