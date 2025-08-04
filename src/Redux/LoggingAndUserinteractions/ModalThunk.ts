import { JSX } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { IConfirmationModalInfo } from '../Entities/ModalEntities';
import { IFormField } from '../Entities/ProcessManagerEntities';
import { AppThunk } from '../ReduxStore';
import { IBodyElement, storeConfirmationBodyElement, storeConfirmationCallback } from './ModalRegistry';
import { IConfirmationResponse, setConfirmationMessage } from './UserConfirmationModalSlice';
import { INewFieldBaseChoiscesProps } from '../../Views/ProcessBuilder/ElementChooser/ModalChoices';


/**
 * This thunk is used to return the button event from the confirmation modal.
 * This function dispatches the setConfirmationMessage action with the confirmation object.
 * 
 * @param confirmationObject - The object containing the details for the confirmation modal.
 * @returns A thunk that dispatches the setConfirmationMessage action.
 */
export const confirmationModalThunk = (confirmationObject: IConfirmationModalInfo): AppThunk<Promise<IConfirmationResponse>> => (dispatch) => {
  return new Promise((resolve) => {
    const id = uuidv4();
    storeConfirmationCallback(id, resolve);
    dispatch(setConfirmationMessage({ confirmationObject, responseId: id}));
  });
};



/** 
 * This thunk is used to show a confirmation modal with additional body elements.
 * It returns a promise that resolves to the user's response (true for confirm, false for cancel).
 * The resposne includes the response form the body, if it contains any.
*/

export const confirmationModalThunkWithBody = (confirmationObject: IConfirmationModalInfo, bodyElementCallback: (props: INewFieldBaseChoiscesProps) => JSX.Element, bodyElementData: IFormField): AppThunk<Promise<IConfirmationResponse>> => (dispatch) => {

  return new Promise((resolve) => {
    // store the resolve function in the callback registry
    const responseId = uuidv4();
    storeConfirmationCallback(responseId, resolve);


    // store the body elements callback
    const bodyId = uuidv4();
    const bodyElement = {
      jsxElement: bodyElementCallback({fieldData: bodyElementData}),
      elementValue: bodyElementData
    } as IBodyElement<IFormField>
    storeConfirmationBodyElement(bodyId, bodyElement)
    
    // storeConfirmationCallback(bodyId, bodyElements);

    dispatch(setConfirmationMessage({ confirmationObject, responseId, bodyId }));
  });
};