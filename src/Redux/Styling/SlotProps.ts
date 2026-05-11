/**
 * This module provides utility functions and objects for managing and merging
 * styling-related properties in a UI application. It includes:
 * 
 * - A `mergeObjects` function to deeply merge multiple objects, handling nested
 *   properties and ensuring proper merging of non-array objects.
 * - Predefined styling configurations such as `getHiddenOverflow`, `removeUnderline`,
 *   and `disableOutline` that return specific styling objects.
 * - A `slotChoices` object that organizes these styling configurations for easy access.
 * - A `slotPropsBuilder` function that takes a list of styling configuration functions,
 *   executes them, and merges their results into a single object.
 * - An `sxBuilder` function that modifies the keys of styling objects to include a colon
 *   prefix and merges the results into a single object.
 * 
 * The main purpose of this module is to streamline the process of defining, modifying,
 * and combining reusable styling configurations for UI components.
 */


const mergeObjects = (...objects: Record<string, any>[]) => {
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


const getHiddenOverflow: (sx?: boolean) => object = (sx?: boolean) =>  {
    if (sx) {
        return {
            overflow: 'hidden',
            textOverflow: 'ellipsis'
        }
    } else {
        return {
            primary: {
                overflow: 'hidden',
                textOverflow: 'ellipsis'
            }    
        }
    }
}    


const removeUnderline: (sx?: boolean) => object = (sx?: boolean) => {
    if (sx) {
        return{
            disableUnderline: true
        }
    } else {
        return {
            input: {
                disableUnderline: true
            }    
        }
    }
}


const disableOutline: (sx?: boolean) => object = (sx?: boolean) => {
    if (sx) {
        return {
            outline: 'none',
            border: 'none'
        }
    } else {
        return {
            focus: {
                outline: 'none',
                border: 'none'
            }
        }
    }
}


const shrinkLable: () => object = () => {
    return {
        inputLabel: {
            shrink: true,
        },
    }
}


// Add a selenium ID for finding the elelemnt using By.css()
// This version only works if the slot has a htmlInput, which is not the case for all slots (e.g. select)
const addSeleniumId: (seleniumId: string) => object = (seleniumId: string) => {
    return {
        htmlInput: {
        'data-seleniumtestid': seleniumId
        }
    }
}

// This version of addSeleniumId is for select fields. The underlying <Input> component is not visible in the DOM and thus cannot be targeted with the data-seleniumtestid attribute. Instead, the attribute is added to the SelectDisplayProps, which lands it on the <div role="combobox">, which is the visible element in the DOM for select fields. This allows us to target select fields with selenium using By.css() and the data-seleniumtestid attribute.
const addSeleniumIdSelect: (seleniumId: string) => object = (seleniumId: string) => {
    return {
        select: {
            SelectDisplayProps: {
                'data-seleniumtestid': seleniumId, // landet auf dem <div role="combobox">
            },
        },
    }
}



const addCustom: (slotName: string , propName: string, propValue: any) => object = (propName: string, propValue: any, slotName?: string) => {
    
    if (!slotName) {
        return {
            [propName]: propValue
        }
    } else {
        return {

            [slotName]: {
                [propName]: propValue
            }
        }
    }
}


export const slotPropsChoices = {
    getHiddenOverflow,
    removeUnderline,
    disableOutline,
    shrinkLable,
    addSeleniumId,
    addSeleniumIdSelect,
    addCustom
}

export const slotChoices = {
    
}


/**
 * Takes either a list of objects or a list of functions that return objects
 * and merges them into a single object.
 * @param probsList 
 * @returns 
 */

export function slotPropsBuilder(probsList: ((() => object) | object)[]){
    let mergeObjectsList: object[] = probsList.map((element) => {
        if (typeof element === 'object') {
            return element
        }
        return element()
    })
    return mergeObjects(...mergeObjectsList)
}





/**
 * Takes either a list of objects or a list of functions that return objects
 * and merges them into a single object. The keys of the function objects are modified
 * to include a colon prefix.
 * @param probsList 
 * @returns 
 */
export function sxBuilder(probsList: ((() => object) | object)[]) {

    const modifiedPropsList = probsList.map((element) => {
        if (typeof element === 'object') {
            return element
        }
        
        let originalObject: object = element();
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