interface middlewareBuilderOptions{
    excludeEndpoints?: string[];
    statusType?: string;
    onAction?: (action: any, storeApi: any) => void;
}

export function middlewareBuilder(options: middlewareBuilderOptions){
    const { excludeEndpoints = [], onAction } = options;

    return function middleware(storeApi: any) {
        return function warpDispatch(next: any) {
            return function handelAction(action: any) {

                const endpointName = action.meta?.arg?.endpointName;

                // Check if the endpoint is excluded
                if (!endpointName || endpointName == null || excludeEndpoints.includes(endpointName)) {
                    // console.log(`Skipping middleware for endpoint: ${endpointName}`);
                    return next(action);
                }


                // Call the onAction callback if provided
                if (onAction) {
                    onAction(action, storeApi);
                }

                return next(action);
            }
        }
    }
}