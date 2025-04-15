import path from "path";

type AppConfig = {
    apiBaseUrl: string;
    apiPort: number;
    logLevel: string;
    debug: boolean;
    env: string;
  };
  
let appConfig: AppConfig = {
    apiBaseUrl: "http://127.0.0.1",
    apiPort: 8000,
    logLevel: "info",
    debug: true,
    env: "development"
  };
  

export async function loadConfig(): Promise<void> {
    try {
        if (typeof window === 'undefined' ) {
            const { promises: fs } = await import("fs"); 
            const jsonPath = path.resolve(process.cwd(), "config.json");
            const file = await fs.readFile(jsonPath, "utf-8");
            const json = JSON.parse(file);
            appConfig = { ...appConfig, ...json };
        } else {
            const response = await fetch("/config.json");
            const json = await response.json();
            appConfig = { ...appConfig, ...json };
        }
    } catch (e) {
        console.error("Failed to load config.json from root directory:", e);
    }
}



export default function getConfig(): AppConfig {
    return appConfig;
}

