import { JSX } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { IConfirmationModalInfo } from '../Entities/ModalEntities';
import { IFormField } from '../Entities/ProcessManagerEntities';
import { AppThunk } from '../ReduxStore';
import { IBodyElement, storeConfirmationBodyElement, storeConfirmationCallback } from './ModalRegistry';
import { IConfirmationResponse, setConfirmationMessage } from './UserConfirmationModalSlice';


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
 * The resposne includes the response from the body, if it contains any.
 *
 * Two supported usages:
 * 1) Provide a renderer function:   (data) => <MyBody {...data} />
 * 2) Provide a JSX element:         <MyBody someProp={...} />
 */

type BodyRenderer<T> = (bodyData: T) => JSX.Element
type BodyInput<T> = 
| {body: BodyRenderer<T>, bodyData: T}
| {body: JSX.Element; bodyData: T}

export const confirmationModalThunkWithBody = <T>(
// confirmationObject: IConfirmationModalInfo, 
// bodyElementCallback: (bodyData: T) => JSX.Element, 
// bodyElementData: T
  confirmationObject: IConfirmationModalInfo,
  bodyInput: BodyInput<T>
): AppThunk<Promise<IConfirmationResponse>> => (dispatch) => {

  return new Promise((resolve) => {
    // store the resolve function in the callback registry
    const responseId = uuidv4();
    storeConfirmationCallback(responseId, resolve);


    // // store the body elements callback
    const bodyId = uuidv4();
    // const bodyElement = {
    //   jsxElement: bodyElementCallback(bodyElementData),
    //   elementValue: bodyElementData
    // } as IBodyElement<IFormField>
    // storeConfirmationBodyElement(bodyId, bodyElement)


    const jsxElement =
      typeof (bodyInput as any).body === 'function'
        ? (bodyInput as { body: BodyRenderer<T>; bodyData: T }).body(
            (bodyInput as { body: BodyRenderer<T>; bodyData: T }).bodyData
          )
        : (bodyInput as { body: JSX.Element }).body;

    const elementValue =
      (bodyInput as { bodyData?: T }).bodyData ?? (null as unknown as T);

    const bodyElement: IBodyElement<T> = {
      jsxElement,
      elementValue,
    };

    // ModalRegistry currently stores a non-generic body element; keep runtime shape stable.
    storeConfirmationBodyElement(bodyId, bodyElement as unknown as IBodyElement<any>);




    

    dispatch(setConfirmationMessage({ confirmationObject, responseId, bodyId }));
  });
};


// Convenience helper for the old call-site style
export const confirmationModalThunkWithBodyRenderer = <T>(
  confirmationObject: IConfirmationModalInfo,
  bodyElementCallback: (bodyData: T) => JSX.Element,
  bodyElementData: T
): AppThunk<Promise<IConfirmationResponse>> =>
  confirmationModalThunkWithBody<T>(confirmationObject, {
    body: bodyElementCallback,
    bodyData: bodyElementData,
  });