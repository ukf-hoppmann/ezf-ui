// TEMPORARY (TASK-040): removed again with `git revert` of the commit "temporär" after the manual test.
import { Box, Button, FormControlLabel, Stack, Switch, Typography } from "@mui/material";
import { useState, useSyncExternalStore } from "react";
import { useAppDispatch, type StoreExtra } from "../../../core";
import { simulation } from "./installConnectionSimulation";
import { simulationTestIds } from "./simulationTestIds";

// Developer tool: the texts are German on purpose and not part of the i18n resources.

/**
 * Development page (`/dev/core/connection`): switches that let requests to the backend fail, and a
 * button that sends one request through the connection of the store, as a plugin API would. The
 * application only notices a lost connection when a request fails, so the button is the trigger.
 */
export function ConnectionSimulation() {
	const dispatch = useAppDispatch();
	const state = useSyncExternalStore(simulation.subscribe, simulation.get);
	const [result, setResult] = useState("–");

	const send = async () => {
		setResult("Anfrage läuft …");
		const answer = await dispatch(async (_dispatch, _getState, { connection }: StoreExtra) =>
			connection.baseQuery({ url: "version", responseHandler: "text" }, {
				signal: new AbortController().signal,
				abort: () => {},
				dispatch: _dispatch,
				getState: _getState,
				extra: undefined,
				endpoint: "version",
				type: "query",
			}, {}),
		);
		setResult(answer.error ? `Fehler: ${JSON.stringify(answer.error)}` : `Antwort: ${String(answer.data)}`);
	};

	return (
		<Box data-testid={simulationTestIds.page} sx={{ p: 3 }}>
			<Typography variant="h5" component="h1" sx={{ mb: 1 }}>
				Verbindungsverlust simulieren
			</Typography>
			<Typography sx={{ mb: 2 }}>
				Vorübergehend: Solange ein Schalter an ist, scheitern Anfragen an das Backend. Die Dateien der Anwendung selbst
				(config.json, plugins.json) bleiben unberührt.
			</Typography>
			<Stack sx={{ mb: 2, alignItems: "flex-start" }}>
				<FormControlLabel
					label="Backend nicht erreichbar"
					control={
						<Switch
							checked={state.unreachable}
							onChange={(event) => simulation.set({ unreachable: event.target.checked })}
							slotProps={{ input: { "data-testid": simulationTestIds.unreachable } as object }}
						/>
					}
				/>
				<FormControlLabel
					label="Backend antwortet mit Fehler 500"
					control={
						<Switch
							checked={state.serverError}
							onChange={(event) => simulation.set({ serverError: event.target.checked })}
							slotProps={{ input: { "data-testid": simulationTestIds.serverError } as object }}
						/>
					}
				/>
			</Stack>
			<Button variant="contained" onClick={() => void send()} data-testid={simulationTestIds.send}>
				Anfrage senden
			</Button>
			<Typography data-testid={simulationTestIds.result} sx={{ mt: 2 }}>
				{result}
			</Typography>
		</Box>
	);
}
