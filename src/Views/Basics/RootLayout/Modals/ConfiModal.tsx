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


export interface ConfirmationModalRequest {
  modalHeader?: string;
  userMessage?: string;
  detailedMessage?: string;
  confirmationButtonText?: string;
  cancelButtonText?: string;
  alertType?: AlertType;
}

export interface ConfirmationModalRequestWithBody<TData extends ConfirmationData = ConfirmationData> extends ConfirmationModalRequest {
	initialData: TData;
	body: ConfirmationBody<TData>;
}

export type AnyConfirmationModalRequest<TData extends ConfirmationData = ConfirmationData> = ConfirmationModalRequest | ConfirmationModalRequestWithBody<TData>;


interface ConfirmationModalProps<TData extends ConfirmationData> {
  request: AnyConfirmationModalRequest<TData>;
  onResponse: (response: ConfirmationResponse<TData>) => void;
}



export function ConfirmationModal<TData extends ConfirmationData>({
	request,
	onResponse,
}: ConfirmationModalProps<TData>) {
	const {t} = useTranslation();
	const hasBody = "body" in request;
	const [data, setData] = useState<TData>(hasBody ? request.initialData : ({} as TData));

	useEffect(() => {
		setData(hasBody ? request.initialData : ({} as TData));
	}, [request]);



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

				{hasBody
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
						<Button 
							onClick={() => closeWithResponse(false)}
							variant="outlined"
						>
							{request.cancelButtonText ?? "Abbrechen"}
						</Button>
					</Grid>

					<Grid size="grow" />

					<Grid size="auto">
						<Button
							onClick={() => closeWithResponse(true)}
							variant="outlined"
						>
							{request.confirmationButtonText ?? "Bestätigen"}
						</Button>
					</Grid>
				</Grid>
			</DialogActions>
		</Dialog>
	);
}