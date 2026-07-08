import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AlertType } from "./ModalProvider";





// export type ConfirmationData = Record<string, unknown>;
/** Data object exchanged between a custom confirmation body and its response. */
export type ConfirmationData = object;


/** Result returned to callers after a confirmation dialog is closed. */
export interface ConfirmationResponse<TData extends ConfirmationData = ConfirmationData> {
  /** True when the user selected the confirmation action; false for cancel or dialog close. */
  buttonSelection: boolean;

  /** Latest body data collected by the dialog, or an empty object for plain confirmations. */
  data: TData;
}



/** Props passed into a custom confirmation body renderer. */
export interface ConfirmationBodyProps<TData extends ConfirmationData> {
  /** Current body data held by the confirmation dialog. */
  data: TData;

  /** Replaces the full body data object. */
  setData: React.Dispatch<React.SetStateAction<TData>>;

  /** Merges a partial update into the current body data object. */
  updateData: (patch: Partial<TData>) => void;
}

/**
 * Renders custom content inside a confirmation dialog.
 *
 * @template TData - Shape of the body data returned with the confirmation response.
 * @param props - Current data and update helpers owned by the confirmation dialog.
 * @returns React content rendered below the confirmation message.
 */
export type ConfirmationBody<TData extends ConfirmationData> =
  (props: ConfirmationBodyProps<TData>) => React.ReactNode;


/** Text, labels, and severity metadata for a plain confirmation dialog. */
export interface ConfirmationModalRequest {
  /** Dialog title; falls back to the translated generic confirmation title. */
  modalHeader?: string;

  /** Main message rendered above an optional custom body. */
  userMessage?: string;

  /** Optional detailed message metadata; currently not rendered by ConfirmationModal. */
  detailedMessage?: string;

  /** Text for the confirmation action button. */
  confirmationButtonText?: string;

  /** Text for the cancel action button. */
  cancelButtonText?: string;

  /** Optional severity metadata for callers that share alert and confirmation request shapes. */
  alertType?: AlertType;
}

/**
 * Confirmation request that renders a custom body and returns its latest data.
 *
 * @template TData - Shape of the custom body data initialized and returned by the dialog.
 */
export interface ConfirmationModalRequestWithBody<TData extends ConfirmationData = ConfirmationData> extends ConfirmationModalRequest {
	/** Initial body data used when the request is rendered. */
	initialData: TData;

	/** Renderer for the body content that can read and update dialog-owned body data. */
	body: ConfirmationBody<TData>;
}

/** Either a plain confirmation request or a request with custom body data. */
export type AnyConfirmationModalRequest<TData extends ConfirmationData = ConfirmationData> = ConfirmationModalRequest | ConfirmationModalRequestWithBody<TData>;


interface ConfirmationModalProps<TData extends ConfirmationData> {
  /** Request describing dialog copy and optional body content. */
  request: AnyConfirmationModalRequest<TData>;

  /** Receives the final button selection and body data when the dialog closes. */
  onResponse: (response: ConfirmationResponse<TData>) => void;
}



/**
 * Renders a confirmation dialog and returns the user's response through onResponse.
 *
 * @template TData - Shape of the optional custom body data managed by the dialog.
 */
export function ConfirmationModal<TData extends ConfirmationData>({
	request,
	onResponse,
}: ConfirmationModalProps<TData>) {
	const {t} = useTranslation();
	const hasBody = "body" in request;
	const [data, setData] = useState<TData>(hasBody ? request.initialData : ({} as TData));

	// New requests must reset body data so stale values from a previous dialog do not leak.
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
							{request.cancelButtonText ?? t('errors.general.cancel')}
						</Button>
					</Grid>

					<Grid size="grow" />

					<Grid size="auto">
						<Button
							onClick={() => closeWithResponse(true)}
							variant="outlined"
						>
							{request.confirmationButtonText ?? t('errors.general.confirm')}
						</Button>
					</Grid>
				</Grid>
			</DialogActions>
		</Dialog>
	);
}
