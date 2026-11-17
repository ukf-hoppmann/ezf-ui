import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Box, Button, FormLabel, IconButton, Stack, TextField } from "@mui/material";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SortableItem } from "../dnd/SortableItem";
import { newEnumOption } from "../model/createTemplate";
import { findField } from "../model/query";
import { processBuilderTestIds } from "../testIds";
import { useTemplateDraft } from "../templates/useTemplateDraft";

/**
 * The choices of an enum field: add, rename, deactivate, and activate again;
 * a choice is never deleted (it may be in use). Inactive choices stay in the
 * list, dimmed, at their place. The active choices can be sorted by their
 * handle (inside the `BuilderDnd` of the page); inactive ones keep their place.
 */
export function EnumOptionsSetting({ fieldId }: { fieldId: string }) {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const [draft, setDraft] = useState("");
	const field = findField(template, fieldId);
	if (!field) return null;
	const options = [...field.enum_options].sort((left, right) => left.position - right.position);

	const add = () => {
		if (draft.trim() === "") return;
		actions.addEnumOption(fieldId, {
			...newEnumOption(draft),
			option: draft,
		});
		setDraft("");
	};
	return (
		<Box>
			<FormLabel>{t("field.enum.label")}</FormLabel>
			<Stack spacing={1} sx={{ mt: 1 }} data-testid={processBuilderTestIds.enumOptions}>
				<SortableContext items={options.filter((option) => option.active).map((option) => option.id)} strategy={verticalListSortingStrategy}>
					{options.map((option) => (
						<SortableItem
							key={option.id}
							id={option.id}
							data={{
								kind: "option",
								fieldId,
								optionId: option.id,
							}}
							disabled={!option.active}
						>
							{({ handle, ref, style }) => (
								<Stack
									ref={ref}
									style={style}
									direction="row"
									spacing={1}
									sx={{
										alignItems: "center",
										opacity: option.active ? 1 : 0.5,
									}}
								>
									{handle ?? <Box sx={{ width: 30, flexShrink: 0 }} />}
									<TextField
										size="small"
										fullWidth
										value={option.option}
										onChange={(event) => actions.renameEnumOption(fieldId, option.id, event.target.value)}
										slotProps={{
											htmlInput: {
												"data-testid": processBuilderTestIds.enumOption(option.id),
											},
										}}
									/>
									<IconButton
										aria-label={option.active ? t("field.enum.deactivate") : t("field.enum.activate")}
										aria-pressed={option.active}
										title={option.active ? t("field.enum.deactivate") : t("field.enum.activate")}
										onClick={() => actions.setEnumOptionActive(fieldId, option.id, !option.active)}
										data-testid={processBuilderTestIds.enumOptionToggle(option.id)}
									>
										{option.active ? <VisibilityIcon /> : <VisibilityOffIcon />}
									</IconButton>
								</Stack>
							)}
						</SortableItem>
					))}
				</SortableContext>
			</Stack>
			<Stack direction="row" spacing={1} sx={{ mt: 1 }}>
				<TextField
					size="small"
					fullWidth
					placeholder={t("field.enum.newPlaceholder")}
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Enter") add();
					}}
					slotProps={{
						htmlInput: {
							"data-testid": processBuilderTestIds.enumNewOption,
						},
					}}
				/>
				<Button variant="outlined" onClick={add} data-testid={processBuilderTestIds.enumAddButton}>
					{t("field.enum.add")}
				</Button>
			</Stack>
		</Box>
	);
}
