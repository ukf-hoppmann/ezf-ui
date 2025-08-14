import { JSX } from "react";
import postLog from "../../General/Logging/logger";

const confirmationCallbacks = new Map<string, (...args: any[]) => any>();

export function storeConfirmationCallback(id: string, callback: (...args: any[]) => any): void {
    confirmationCallbacks.set(id, callback);
}

export function resolveConfirmationCallback(id: string, ...args: any[]): void {
    const callback = confirmationCallbacks.get(id);
    if (callback) {
        callback(...args);
        confirmationCallbacks.delete(id); // Optionally remove the callback after resolving
    } else {
        postLog({
            logLevel: 'warn',
            screen: true,
            logInfo: {
                action: 'Resolving confirmationCallback',
                message: `No callback found for id: ${id}`
            },
        })
    }
}


export function getCallback(id: string): ((...args: any[]) => any) | undefined {
    return confirmationCallbacks.get(id);
}



// This map is used to store the JSX body for the confirmation modal
// the map holds an id, an JSX elment and its corresponding vlaues
// The values are needed in order to be able to pass them back on confirmation

const bodyElementMap = new Map<string, IBodyElement<any>>();

export interface IBodyElement<T> {
    jsxElement: JSX.Element
    elementValue: T
}

export function storeConfirmationBodyElement<T>(id: string, element: IBodyElement<T>) {
    bodyElementMap.set(id, element)
}


export function getConfirmationBodyElement<T>(id: string): IBodyElement<T> | undefined {
    
    const bodyElement = bodyElementMap.get(id)

    if (bodyElement) {
        return bodyElement
    } else {
        return undefined
    }
}

export function removeConfirmationBodyElementFromMap(id: string) {
    bodyElementMap.delete(id)
}