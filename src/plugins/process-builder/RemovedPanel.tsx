import { useDraggable } from "@dnd-kit/core";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import RestoreFromTrashOutlinedIcon from "@mui/icons-material/RestoreFromTrashOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Box, ButtonBase, Divider, IconButton, List, ListItem, ListSubheader, Menu, MenuItem, Typography } from "@mui/material";
import { useMemo, useState, type ComponentType, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import type { DragData } from "./dnd/dragData";
import { useDrop } from "./dnd/dropEvents";
import { restoreTargets, type RemovedEntry } from "./dnd/restoreTargets";
import { EditorPanel } from "./EditorPanel";
import { fieldTypeIcons } from "./fieldTypes";
import { HintTooltip } from "./HintTooltip";
import { removedElements } from "./model/removed";
import { processBuilderTestIds } from "./testIds";
import { useTemplateDraft } from "./useTemplateDraft";

/** A small heading above a group of entries. */
function Heading({ children }: { children: string }) {
	return (
		<Typography variant="caption" color="text.secondary" sx={{ display: "block", py: 0.25 }}>
			{children}
		</Typography>
	);
}

/** One entry: the icon, the name, where it came from, and „Wiederherstellen“ (disabled with a hint when it cannot be restored in place). */
function Entry({
	id,
	kind,
	data,
	icon: Icon,
	label,
	unnamed,
	origin,
	restorable,
	onRestore,
}: {
	id: string;
	kind: "form" | "field";
	/** What the entry carries when it is dragged; the menu „Wiederherstellen in …“ drops the same. */
	data: RemovedEntry;
	icon: ComponentType<{ fontSize?: "small" }>;
	label: string;
	unnamed: string;
	origin?: string;
	restorable: boolean;
	onRestore(): void;
}) {
	const { t } = useTranslation("process-builder");
	const empty = label.trim() === "";
	const { template } = useTemplateDraft();
	const drop = useDrop();
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const targets = useMemo(() => (anchor === null ? undefined : restoreTargets(template, data)), [anchor, template, data]);
	const unnamedForm = t("tree.unnamed");
	const pick = (target: DragData) => {
		setAnchor(null);
		drop(data, target);
	};
	const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({ id: `removed.${id}`, data });
	return (
		<ListItem ref={setNodeRef} disableGutters dense data-testid={processBuilderTestIds.removedItem(id)} data-kind={kind} sx={{
				gap: 0.5,
				py: 0.25,
				opacity: isDragging ? 0.5 : 1,
				// The button ⋯ shows while the pointer is on the entry and while the focus is in it, so that the list stays quiet.
				"& .removed-menu-button": { opacity: 0 },
				"&:hover .removed-menu-button, &:focus-within .removed-menu-button, & .removed-menu-button.Mui-focusVisible": { opacity: 1 },
			}}
		>
			<IconButton
				size="small"
				ref={setActivatorNodeRef}
				aria-label={t("removed.dragHandle")}
				title={t("removed.dragHandle")}
				data-testid={processBuilderTestIds.removedDragHandle(id)}
				sx={{ cursor: "grab", touchAction: "none", flexShrink: 0, p: 0.25 }}
				{...attributes}
				{...listeners}
			>
				<DragIndicatorIcon fontSize="small" />
			</IconButton>
			<Icon fontSize="small" />
			<Box sx={{ minWidth: 0, flexGrow: 1 }}>
				<Typography variant="body2" noWrap sx={{ fontStyle: empty ? "italic" : undefined }}>
					{empty ? unnamed : label}
				</Typography>
				{origin !== undefined && (
					<Typography variant="caption" color="text.secondary" noWrap sx={{ display: "block" }}>
						{t("removed.from", { form: origin.trim() === "" ? t("fields.unnamed") : origin })}
					</Typography>
				)}
			</Box>
			<HintTooltip title={restorable ? t("removed.restore") : t("removed.formRemovedHint")} placement="left">
				<span>
					<IconButton size="small" aria-label={t("removed.restore")} disabled={!restorable} onClick={onRestore} data-testid={processBuilderTestIds.removedRestoreButton(id)}>
						<RestoreFromTrashOutlinedIcon fontSize="small" />
					</IconButton>
				</span>
			</HintTooltip>
			<IconButton
				size="small"
				className="removed-menu-button"
				aria-label={t("removed.more")}
				aria-haspopup="menu"
				aria-expanded={anchor !== null}
				onClick={(event: MouseEvent<HTMLElement>) => setAnchor(event.currentTarget)}
				data-testid={processBuilderTestIds.removedMenuButton(id)}
				sx={{ p: 0.25 }}
			>
				<MoreVertIcon fontSize="small" />
			</IconButton>
			<Menu anchorEl={anchor} open={anchor !== null} onClose={() => setAnchor(null)}>
				<ListSubheader sx={{ lineHeight: "32px" }}>{data.kind === "removedField" ? t("removed.restoreIn") : t("removed.insertIn")}</ListSubheader>
				{targets?.forms.map((form) => (
					<MenuItem key={form.formId} dense onClick={() => pick(form.target)} data-testid={processBuilderTestIds.removedMenuItem(id, form.formId)} sx={{ pl: 2 + form.depth * 2 }}>
						{form.label.trim() === "" ? unnamedForm : form.label}
					</MenuItem>
				))}
				{targets?.forms.length === 0 && targets.mainForm === undefined && (
					<MenuItem dense disabled>
						{t("removed.noTarget")}
					</MenuItem>
				)}
				{targets?.mainForm !== undefined && <Divider />}
				{targets?.mainForm !== undefined && (
					<MenuItem dense onClick={() => pick(targets.mainForm!)} data-testid={processBuilderTestIds.removedMenuItem(id, "main")}>
						{t("removed.asMainForm")}
					</MenuItem>
				)}
			</Menu>
		</ListItem>
	);
}

/**
 * „Entfernt“, the right column under „Eigenschaften“ (spec STORY-020, section
 * 2): the removed main forms and the removed fields of the template, grouped,
 * with the number in the heading. The head opens and closes the list; it starts
 * closed, so that the paper only takes the room of its head. „Wiederherstellen“
 * puts an entry back at its old place; for a field of a removed form it is
 * disabled, as the form has to come back first (or the field is dragged out).
 */
export function RemovedPanel() {
	const { t } = useTranslation("process-builder");
	const { template, actions } = useTemplateDraft();
	const removed = useMemo(() => removedElements(template), [template]);
	const [expanded, setExpanded] = useState(false);
	const count = removed.forms.length + removed.fields.length;

	const header = (
		<ButtonBase
			onClick={() => setExpanded((current) => !current)}
			aria-expanded={expanded}
			aria-label={t("removed.toggle")}
			data-testid={processBuilderTestIds.removedToggle}
			sx={{ display: "flex", justifyContent: "space-between", width: "100%", borderRadius: 1, textAlign: "left" }}
		>
			<Typography variant="subtitle1" component="h2">
				{`${t("removed.title")} (${count})`}
			</Typography>
			{expanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
		</ButtonBase>
	);

	return (
		<EditorPanel header={header} grow={expanded} testId={processBuilderTestIds.removedPanel}>
			{expanded &&
				(count === 0 ? (
					<Typography color="text.secondary" variant="body2" data-testid={processBuilderTestIds.removedEmptyNotice} sx={{ pt: 1 }}>
						{t("removed.none")}
					</Typography>
				) : (
					<Box sx={{ pt: 0.5 }}>
						{removed.forms.length > 0 && (
							<>
								<Heading>{t("removed.forms")}</Heading>
								<List disablePadding>
									{removed.forms.map((form) => (
										<Entry key={form.formId} id={form.formId} kind="form" data={{ kind: "removedForm", formId: form.formId }} icon={DescriptionOutlinedIcon} label={form.label} unnamed={t("tree.unnamed")} restorable onRestore={() => actions.restoreForm(form.formId)} />
									))}
								</List>
							</>
						)}
						{removed.fields.length > 0 && (
							<>
								<Heading>{t("removed.fields")}</Heading>
								<List disablePadding>
									{removed.fields.map((field) => (
										<Entry
											key={field.fieldId}
											id={field.fieldId}
											kind="field"
											data={{ kind: "removedField", fieldId: field.fieldId }}
											icon={fieldTypeIcons[field.type as keyof typeof fieldTypeIcons] ?? DescriptionOutlinedIcon}
											label={field.label}
											unnamed={t("fields.unnamed")}
											origin={field.formLabel}
											restorable={field.restorable}
											onRestore={() => actions.restoreField(field.fieldId)}
										/>
									))}
								</List>
							</>
						)}
					</Box>
				))}
		</EditorPanel>
	);
}
