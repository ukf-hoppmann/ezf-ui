import { Box, Button, TextField } from "@mui/material";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { banners, type BannerHandle } from "../../core";
import { isPatientFormChanged, validatePatientForm, type PatientFormField, type PatientFormValues } from "./patientFormModel";
import { patientTestIds } from "./testIds";
import type { Patient } from "./types";

/** How long the hint about an invalid form stays. */
const invalidBannerMs = 4000;

export interface PatientFormProps {
	/** The values the form starts with; later changes of this prop do not change what is typed. */
	initial: PatientFormValues;
	/** Called with the values of a valid form. The form stays unsaveable until the returned promise settles; if it rejects, the typed values stay. */
	onSubmit(values: PatientFormValues): Promise<void> | void;
	onCancel(): void;
	/** Called with `true` while the values differ from `initial`, otherwise with `false`. */
	onDirtyChange?(changed: boolean): void;
}

const sexes: readonly Patient["sex"][] = ["m", "f", "u"];

/** The label of a field: the column heading of the patient table. */
const labelKey: Record<PatientFormField, string> = {
	first_name: "patientTable.columns.firstName",
	last_name: "patientTable.columns.lastName",
	date_of_birth: "patientTable.columns.dateOfBirth",
	sex: "patientTable.columns.sex",
	primary_hospital_id: "patientTable.columns.piz",
};

/**
 * The form for the master data of a patient: first and last name, date of
 * birth, sex, and PIZ, all required. It knows neither the backend nor the page:
 * what it starts with, what to do with valid values, and what cancelling does
 * come from outside, so editing a patient and creating one (empty `initial`)
 * share it. Errors show for a field once the user has left it, and for all
 * fields after the first try to save.
 */
export function PatientForm({ initial, onSubmit, onCancel, onDirtyChange }: PatientFormProps) {
	const { t } = useTranslation("patient");
	const [values, setValues] = useState(initial);
	const [touched, setTouched] = useState<ReadonlySet<PatientFormField>>(new Set());
	const [tried, setTried] = useState(false);
	const [saving, setSaving] = useState(false);
	const invalidBanner = useRef<BannerHandle>(undefined);
	const errors = useMemo(() => validatePatientForm(values), [values]);
	const changed = isPatientFormChanged(initial, values);

	const reportChange = useRef(onDirtyChange);
	useEffect(() => {
		reportChange.current = onDirtyChange;
	});
	useEffect(() => {
		reportChange.current?.(changed);
	}, [changed]);

	const touch = (name: PatientFormField) => setTouched((current) => (current.has(name) ? current : new Set(current).add(name)));
	/** A field counts as touched from its first change on, so its error shows while the user types. */
	const change = (name: PatientFormField, value: string) => {
		touch(name);
		setValues((current) => ({ ...current, [name]: value }));
	};
	const leave = touch;

	const submit = async (event: FormEvent) => {
		event.preventDefault();
		setTried(true);
		if (saving) return;
		if (Object.keys(errors).length > 0) {
			invalidBanner.current?.close();
			invalidBanner.current = banners.show({ severity: "warning", message: t("form.invalid"), autoHideMs: invalidBannerMs });
			return;
		}
		setSaving(true);
		try {
			await onSubmit(values);
		} catch {
			// The caller has told the user; the typed values stay so that saving can be tried again.
		} finally {
			setSaving(false);
		}
	};

	/** The props every field shares. */
	const common = (name: PatientFormField) => {
		const error = errors[name];
		const shown = error !== undefined && (tried || touched.has(name));
		return {
			required: true,
			size: "small" as const,
			fullWidth: true,
			label: t(labelKey[name]),
			value: values[name],
			error: shown,
			onBlur: () => leave(name),
			helperText: shown ? t(`form.errors.${error}`) : undefined,
			slotProps: {
				htmlInput: { "data-testid": patientTestIds.formField(name) },
				formHelperText: { "data-testid": patientTestIds.formError(name) },
				inputLabel: { shrink: true },
			},
		};
	};
	const text = (name: PatientFormField) => <TextField {...common(name)} onChange={(event: ChangeEvent<HTMLInputElement>) => change(name, event.target.value)} />;

	const sex = common("sex");
	return (
		<Box component="form" noValidate onSubmit={submit} data-testid={patientTestIds.form} sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
			{text("first_name")}
			{text("last_name")}
			<TextField {...common("date_of_birth")} type="date" onChange={(event) => change("date_of_birth", event.target.value)} />
			<TextField
				{...sex}
				select
				onChange={(event) => change("sex", event.target.value)}
				slotProps={{ ...sex.slotProps, select: { native: true } }}
			>
				<option value="">{t("form.chooseSex")}</option>
				{sexes.map((value) => (
					<option key={value} value={value}>
						{t(`patientTable.sex.${value}`)}
					</option>
				))}
			</TextField>
			<TextField
				{...common("primary_hospital_id")}
				onChange={(event) => change("primary_hospital_id", event.target.value.replace(/\D/g, ""))}
				slotProps={{ ...common("primary_hospital_id").slotProps, htmlInput: { "data-testid": patientTestIds.formField("primary_hospital_id"), inputMode: "numeric" } }}
			/>
			<Box sx={{ display: "flex", justifyContent: "space-between", pt: 1 }}>
				<Button variant="outlined" onClick={onCancel} data-testid={patientTestIds.formCancel}>
					{t("form.cancel")}
				</Button>
				<Button type="submit" variant="outlined" disabled={saving} data-testid={patientTestIds.formSave}>
					{t("form.save")}
				</Button>
			</Box>
		</Box>
	);
}
