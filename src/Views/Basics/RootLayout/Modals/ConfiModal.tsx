import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertType } from "./ModalProvider";





// export type ConfirmationData = Record<string, unknown>;
export type ConfirmationData = object;

export interface ConfirmationResponse<TData extends ConfirmationData = ConfirmationData> {
  buttonSelection: boolean;
  data: TData;
}



export interface ConfirmationBodyProps<TData extends ConfirmationData> {
  data: TData;
  setData: React.Dispatch<React.SetStateAction<TData>>;
  updateData: (patch: Partial<TData>) => void;
}

export type ConfirmationBody<TData extends ConfirmationData> =
  (props: ConfirmationBodyProps<TData>) => React.ReactNode;


export interface ConfirmationModalRequest<TData extends ConfirmationData = ConfirmationData> {
  modalHeader?: string;
  userMessage?: string;
  detailedMessage?: string;
  confirmationButtonText?: string;
  cancelButtonText?: string;
  alertType?: AlertType;
  initialData: TData;
  body?: ConfirmationBody<TData>;
}


interface ConfirmationModalProps<TData extends ConfirmationData> {
  request: ConfirmationModalRequest<TData>;
  onResponse: (response: ConfirmationResponse<TData>) => void;
}



export function ConfirmationModal<TData extends ConfirmationData>({
	request,
	onResponse,
}: ConfirmationModalProps<TData>) {
	const {t} = useTranslation();

	const [data, setData] = useState<TData>(request.initialData);

	useEffect(() => {
		setData(request.initialData);
	}, [request.initialData]);



	const updateData = useCallback((patch: Partial<TData>) => {
		setData((currentData) => ({
			...currentData,
			...patch,
		}));
	}, []);



	const closeWithResponse = useCallback(
		(buttonSelection: boolean) => {
			onResponse({
				buttonSelection,
				data,
			});
		},
		[data, onResponse],
	);



	return (
		<Dialog open={true} onClose={() => closeWithResponse(false)}>
			<DialogTitle>
				{request.modalHeader ?? t("errors.general.confirmationRequirement")}
			</DialogTitle>

			<DialogContent>
				{request.userMessage ? (
					<Box sx={{ marginBottom: 2 }}>{request.userMessage}</Box>
				) : null}

				{request.body
					? request.body({
							data,
							setData,
							updateData,
						})
					: null}
			</DialogContent>

			<DialogActions>
				<Grid container sx={{ width: "100%" }}>
					<Grid size="auto">
						<Button onClick={() => closeWithResponse(false)}>
							{request.cancelButtonText ?? "Abbrechen"}
						</Button>
					</Grid>

					<Grid size="grow" />

					<Grid size="auto">
						<Button
							onClick={() => closeWithResponse(true)}
							variant="contained"
						>
							{request.confirmationButtonText ?? "Bestätigen"}
						</Button>
					</Grid>
				</Grid>
			</DialogActions>
		</Dialog>
	);
}