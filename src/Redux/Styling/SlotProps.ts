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

const addBorder: () => object = () => {
    return {border: '1px solid red'}
}

const fullWidth: () => object = () => {
    return {
        with: '100%'
    }
}

const fullHeight: () => object = () => {
    return {
        height: '100%'
    }
}

const fullSize: () => object = () => {
    return mergeObjects(fullWidth(), fullHeight())

}

const overFlowScroll: () => object = () => {
    return {
        overflow: 'scroll'
    }
}


const centricPositioning: () => object = () => {
    return {
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
    }
    // position: 'absolute',
    // top: '50%',
    // left: '50%',
    // transform: 'translate(-50%, -50%)',
}



export const slotPropsChoices = {
    getHiddenOverflow,
    removeUnderline,
    disableOutline,
    shrinkLable
}

export const slotChoices = {
    
}

export const sxChoices = {
    addBorder,
    fullWidth,
    fullHeight,
    fullSize,
    centricPositioning,
    overFlowScroll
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