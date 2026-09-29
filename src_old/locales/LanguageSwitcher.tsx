import { FormControl, MenuItem, Select } from "@mui/material";
import React from "react";
import { useTranslation } from "react-i18next";

export function LanguageSwitcher() {

    const { i18n } = useTranslation();
    const [language, setLanguage] = React.useState(i18n.language)
    
    return (
        <FormControl size="small" sx={{minWidth: 80, maxHeight: 10}}>
            <Select
                variant="standard"
                value={language}
                onChange={(event) => {
                    setLanguage(event.target.value);
                    i18n.changeLanguage(event.target.value);
                }}
            >
                <MenuItem value="de" children="🇩🇪 DE" />
                <MenuItem value="en" children="🇬🇧 EN" />
                <MenuItem value="fr" children="🇫🇷 FR" />
                
            </Select>

        </FormControl>

    );


}