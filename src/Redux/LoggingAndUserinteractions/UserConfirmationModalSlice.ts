/**
 * The aim of this slice is to generate a modal that has button to confirm or decline
 * The body of the modal is modular and can contian different elements like additional information 
 * or a custom JSX body
 * 
 * Redux slice for managing the state of a user confirmation modal dialog.
 * 
 * This slice handles opening and closing the confirmation modal, setting the confirmation message,
 * and processing the user's response (confirm or cancel). It also manages optional identifiers for
 * response callbacks and modal body elements, enabling advanced modal management and cleanup.
 * 
 * @template T - The type of the confirmation modal information object.
 * 
 * @see IConfirmationModalInfo
 * @see IConfirmationResponse
 * @see resolveConfirmationCallback
 * @see removeConfirmationBodyElementFromMap
 */
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IConfirmationModalInfo } from "../Entities/ModalEntities";
import { removeConfirmationBodyElementFromMap, resolveConfirmationCallback } from "./ModalRegistry";

/**
 * 
 */


export interface IConfirmationResponse {
  buttonSelection: boolean
  data?: any
}

interface IUserConfirmationModalState< T extends IConfirmationModalInfo > {
  isOpen: boolean;
  confirmationObject: T;
  // responseFn?: (value: boolean) => void; // Optional callback for confirmation response
  responseId?: string; // Optional ID for the confirmation response
  bodyId?: string; // Optional ID for the body element
}

const initialState: IUserConfirmationModalState<IConfirmationModalInfo> = {
  isOpen: false,
  confirmationObject: {} as IConfirmationModalInfo,
};

const UserConfirmationModalSlice = createSlice({
  name: 'userConfirmationModalSlice',
  initialState,
  reducers: {
    setConfirmationMessage<T extends IConfirmationModalInfo>(
        state: IUserConfirmationModalState<T>,
        action: PayloadAction<{ confirmationObject: T, responseId?: string, bodyId?: string }>
    ) {
        state.confirmationObject = action.payload.confirmationObject;
        state.isOpen = true;
        state.responseId = action.payload.responseId;
        if (action.payload.bodyId) {
          state.bodyId = action.payload.bodyId;
        }
    },

    /**
     * Handles the user's response to the confirmation dialog.
     * This function is called when the user confirms or cancels the action.
     * It dispatches the response to the provided response function and closes the modal.
     * @param state - The current state of the user confirmation modal.
     * @param action - The action containing the user's response (true for confirm, false for cancel).
     */

    respondToConfirmation(state, action: PayloadAction<IConfirmationResponse>) {
        // state.responseId?.(action.payload);
        if (state.responseId) {
          resolveConfirmationCallback(state.responseId, action.payload);
        }

        if (state.bodyId) {
          removeConfirmationBodyElementFromMap(state.bodyId)
          state.bodyId = undefined
        }
        
        state.isOpen = false;
        state.responseId = undefined; // Clear the response function after use
        // state.confirmationObject = {} as IConfirmationModalInfo; // Clear the confirmation object
    },

    
    
    
    closeConfirmation(state) {
        state.isOpen = false;
        state.responseId = undefined;
    }
  },
});

export const { 
    setConfirmationMessage,
    respondToConfirmation,
    closeConfirmation
} = UserConfirmationModalSlice.actions;

export default UserConfirmationModalSlice.reducer;
