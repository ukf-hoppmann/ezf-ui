// Public API of the core (architecture rule 2). Other layers import only from here.

export { initI18n, type InitI18nOptions } from "./i18n/initI18n";
export { RootLayout } from "./layout/RootLayout";
export { ModalHost } from "./modals/ModalHost";
export { ConsoleSink } from "./logging/ConsoleSink";
export { createLogging } from "./logging/createLogging";
export { logging } from "./logging/logging";
export { LoggerOriginProvider } from "./logging/LoggerOriginProvider";
export { MemorySink } from "./logging/MemorySink";
export { toLoggable, type LoggableLimits } from "./logging/toLoggable";
export type {
	Logger,
	LogEntry,
	LogInput,
	LogLevel,
	Logging,
	LoggingConfig,
	LogSink,
	SinkContext,
	SinkLevels,
} from "./logging/types";
export { useLogger } from "./logging/useLogger";
export { coreTestIds } from "./testIds";
export { theme } from "./theme/theme";
