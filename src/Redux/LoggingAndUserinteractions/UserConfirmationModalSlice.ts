import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { IConfirmationModalInfo } from "../Entities/ErrorEntities";


interface IUserConfirmationModalState< T extends IConfirmationModalInfo > {
  isOpen: boolean;
  confirmationObject: T;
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
        action: PayloadAction<{ confirmationObject: T }>
    ) {
      state.confirmationObject = action.payload.confirmationObject;
      state.isOpen = true;

    },

    closeConfirmation(state) {
      state.isOpen = false;
    }
  },
});

export const { 
    setConfirmationMessage,
    closeConfirmation
} = UserConfirmationModalSlice.actions;

export default UserConfirmationModalSlice.reducer;
