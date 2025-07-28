import { AppThunk } from '../ReduxStore';
import { setConfirmationMessage } from './UserConfirmationModalSlice';
import { IConfirmationModalInfo } from '../../Redux/Entities/ErrorEntities';
import { v4 as uuidv4 } from 'uuid';
import { storeConfirmationCallback } from './ConfirmationCallbackregistry';


/**
 * This thunk is used to return the button event from the confirmation modal.
 * This function dispatches the setConfirmationMessage action with the confirmation object.
 * 
 * @param confirmationObject - The object containing the details for the confirmation modal.
 * @returns A thunk that dispatches the setConfirmationMessage action.
 */
export const confirmationModalThunk = (confirmationObject: IConfirmationModalInfo): AppThunk<Promise<boolean>> => (dispatch) => {
  return new Promise((resolve) => {
    const id = uuidv4();
    storeConfirmationCallback(id, resolve);
    dispatch(setConfirmationMessage({ confirmationObject, responseId: id }));
  });
};