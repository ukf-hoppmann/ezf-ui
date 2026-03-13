import { Button } from "@mui/material";


interface PreviewTemplateButtonProps {
    isPreview: boolean;
    setIsPreview: (preview: boolean) => void;
}


export function PreviewTemplateButton(props: PreviewTemplateButtonProps) {

    // const [isPreview, setIsPreview] = React.useState(false);
    const {isPreview, setIsPreview} = props

    // I BREAK:
    //     IN THE MIDDLE OF SWITCHING TO BASEOUTLET INSTEAD OF PASSING PROPS TO OPEN THE PREVIEW IN THE SELECTION PANEL. NEEDS TO SET PREVIEW IN OUTLET UPON BUTTON CLICK.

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
