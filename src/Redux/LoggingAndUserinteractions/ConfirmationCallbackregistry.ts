


const confirmationCallbacks = new Map<string, (...args: any[]) => void>();

export function storeConfirmationCallback(id: string, callback: (...args: any[]) => void): void {
    confirmationCallbacks.set(id, callback);
}

export function resolveConfirmationCallback(id: string, ...args: any[]): void {
    const callback = confirmationCallbacks.get(id);
    if (callback) {
        callback(...args);
        confirmationCallbacks.delete(id); // Optionally remove the callback after resolving
    } else {
        console.warn(`No callback found for id: ${id}`);
    }
}