import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IConfirmationModalInfo } from "../Entities/ErrorEntities";


interface IUserConfirmationModalState< T extends IConfirmationModalInfo > {
  isOpen: boolean;
  confirmationObject: T;
  responseFn?: (value: boolean) => void; // Optional callback for confirmation response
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
        action: PayloadAction<{ confirmationObject: T, responseFn?: (value: boolean) => void }>
    ) {
        state.confirmationObject = action.payload.confirmationObject;
        state.isOpen = true;
        state.responseFn = action.payload.responseFn; // Store the response function if provided
    },

    /**
     * Handles the user's response to the confirmation dialog.
     * This function is called when the user confirms or cancels the action.
     * It dispatches the response to the provided response function and closes the modal.
     * @param state - The current state of the user confirmation modal.
     * @param action - The action containing the user's response (true for confirm, false for cancel).
     */

    respondToConfirmation(state, action: PayloadAction<boolean>) {
        state.responseFn?.(action.payload);
        state.isOpen = false;
        state.responseFn = undefined; // Clear the response function after use
        // state.confirmationObject = {} as IConfirmationModalInfo; // Clear the confirmation object
    },

    
    
    
    closeConfirmation(state) {
        state.isOpen = false;
        state.responseFn = undefined;
    }
  },
});

export const { 
    setConfirmationMessage,
    respondToConfirmation,
    closeConfirmation
} = UserConfirmationModalSlice.actions;

export default UserConfirmationModalSlice.reducer;
