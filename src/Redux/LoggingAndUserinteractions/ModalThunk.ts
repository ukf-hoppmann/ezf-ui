import { AppThunk } from '../ReduxStore';
import { setConfirmationMessage } from './UserConfirmationModalSlice';
import { IConfirmationModalInfo } from '../../Redux/Entities/ErrorEntities';


/**
 * This thunk is used to return the button event from the confirmation modal.
 * This function dispatches the setConfirmationMessage action with the confirmation object.
 * 
 * @param confirmationObject - The object containing the details for the confirmation modal.
 * @returns A thunk that dispatches the setConfirmationMessage action.
 */
export const confirmationModalThunk = (
  confirmationObject: IConfirmationModalInfo
): AppThunk<Promise<boolean>> => (dispatch) => {

  return new Promise((resolve) => {

    console.log((resolve));
    

    dispatch(setConfirmationMessage({ confirmationObject, responseFn: resolve }));
  });
  
};







const confirmationModalThunkAlt = ({ dispatch, getState }) => next => action => {

  if (typeof action === 'function') {
    return action(dispatch, getState);
  }





};