import { Button } from "@mui/material";


interface PreviewTemplateButtonProps {
    isPreview: boolean;
    setIsPreview: (preview: boolean) => void;
}


export function PreviewTemplateButton(props: PreviewTemplateButtonProps) {

    // const [isPreview, setIsPreview] = React.useState(false);
    const {isPreview, setIsPreview} = props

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
