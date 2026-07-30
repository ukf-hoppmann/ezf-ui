import { AddCircle } from "@mui/icons-material";
import { Button } from "@mui/material";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";
import { initProcess } from "../../ProcessBuilderMainView";
import { useTranslation } from "react-i18next";

interface NewProcessButtonProps {
    setProcessTemplate: (template: IProcess) => void;
}

export function NewProcessButton(props: NewProcessButtonProps) {
    const { setProcessTemplate } = props;
    const { t } = useTranslation();


    const handleNewProcess = () => {
        setProcessTemplate(initProcess())
    }



    return (
        <Button
            variant="outlined" 
            onClick={handleNewProcess}
            fullWidth
            children={t("general.buttons.new")}
            startIcon={<AddCircle />}
        />
    );
}