import { Delete, LabelImportant } from "@mui/icons-material";
import { Divider, FormControlLabel, Stack } from "@mui/material";
import RemovedFields from "./RemovedFields";
import RemovedForms from "./RemovedForms";
import { useProcessBuilderContext } from "../ProcessBuilderContext";
import { useTranslation } from "react-i18next";




export default function RemovedElementsView() {
    const {processTemplate} = useProcessBuilderContext()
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

            <RemovedForms curProcess={processTemplate} />

            <Divider />


            <FormControlLabel
                label={t("builder.general.fields")}
                control={<LabelImportant />}
            />
            <RemovedFields curProcess={processTemplate} />
        </Stack>
    )

}


