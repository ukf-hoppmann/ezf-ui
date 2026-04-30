import { Button, Stack } from "@mui/material";
import { useTranslation } from "react-i18next";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <Stack direction="row" spacing={1}>
      <Button onClick={() => i18n.changeLanguage("de")}>
        DE
      </Button>
      <Button onClick={() => i18n.changeLanguage("en")}>
        EN
      </Button>
    </Stack>
  );
}