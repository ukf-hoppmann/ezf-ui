import { Delete, LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";
import RemovedFields from "./RemovedFields";
import RemovedForms from "./RemovedForms";




export default function RemovedElementsView() {
        
    const { t } = useTranslation();

    return (
        <Stack
            spacing={1}
            sx={{
                alignContent: 'center',
                justifyContent: 'center'
            }}
        >
            <FormControlLabel 
                control={<Delete />}
                label={t("builder.general.removedElements")}
            />
            <Divider />

            
            <FormControlLabel
                label={t("builder.general.forms")}
                control={<LabelImportant />}
            />

            <RemovedForms />

            <Divider />


            <FormControlLabel
                label={t("builder.general.fields")}
                control={<LabelImportant />}
            />
            <RemovedFields />
        </Stack>
    )

}


