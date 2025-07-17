import { AppThunk } from '../ReduxStore';
import { setConfirmationMessage } from './UserConfirmationModalSlice';
import { IConfirmationModalInfo } from '../../Redux/Entities/ErrorEntities';


/**
 * Thunk to show a confirmation modal with the provided confirmation object.
 * This function dispatches the setConfirmationMessage action with the confirmation object.
 * 
 * @param confirmationObject - The object containing the details for the confirmation modal.
 * @returns A thunk that dispatches the setConfirmationMessage action.
 */
export const showConfirmationModal = (
  confirmationObject: IConfirmationModalInfo
): AppThunk<Promise<boolean>> => (dispatch) => {
  return new Promise((resolve) => {
    dispatch(setConfirmationMessage({ confirmationObject, responseFn: resolve }));
  });
};