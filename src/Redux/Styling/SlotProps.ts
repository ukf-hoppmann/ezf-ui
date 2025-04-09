/**
 * This module provides utility functions and objects for managing and merging
 * styling-related properties in a Redux-based UI application. It includes:
 * 
 * - A `mergeObjects` function to deeply merge multiple objects, handling nested
 *   properties and avoiding overwriting arrays.
 * - Predefined styling configurations such as `getHiddenOverflow` and `removeUnderline`
 *   that return specific styling objects.
 * - A `slotChoices` object that organizes these styling configurations for easy access.
 * - A `slotPropsBuilder` function that takes a list of styling configuration functions,
 *   executes them, and merges their results into a single object.
 * 
 * The main purpose of this module is to streamline the process of defining and combining
 * reusable styling configurations for UI components.
 */


export const mergeObjects = (...objects: Record<string, any>[]) => {
    return objects.reduce((acc, obj) => {
        for (const key in obj) {
            if (obj[key] && typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                acc[key] = mergeObjects(acc[key] || {}, obj[key]);
            } else {
                acc[key] = obj[key];
            }
        }
        return acc;  
    }, {});
};


const getHiddenOverflow: () => object = () =>  {
    return {
        primary: {
            overflow: 'hidden',
            textOverflow: 'ellipsis'
        }    
    }    
}    


const removeUnderline: () => object = () => {
    return {
        input: {
            disableUnderline: true
        }    
    }
}


const disableOutline: () => object = () => {
    return {
        "focus": {
            outline: 'none',
            border: 'none'
        }
    }
}




export const slotChoices = {
    getHiddenOverflow,
    removeUnderline,
    disableOutline
}

export function slotPropsBuilder(probsList: (() => object)[]){
    return mergeObjects(...probsList.map((func) => func()))
}




export function sxBuilder(probsList: (() => object)[]) {

    const modifiedPropsList = probsList.map((func) => {

        const originalObject = func();
        const modObject = Object.entries(originalObject).map(([key, value]: [string, any]) => {
            let newKey = ":" + String(key)
            return {
                [newKey]: value
            }
        })
        return Object.assign({}, ...modObject);
    })
    return mergeObjects(...modifiedPropsList)
}