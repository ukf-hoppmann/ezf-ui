import * as path from 'path';
import { readFileSync } from 'fs'
import {renderHook} from '@testing-library/react'

import processManagerReducer, { setFormValues } from '../../Redux/Api/ProcessManager/ProcessManagerSlices'


describe('processTrackerSlice - setPatient', () => {
    const testJsonPath = path.resolve(process.cwd(), "../EZF-Backend/TestData/ProcessTracker/ExampleForms1.json");
    const samplePatient = JSON.parse(readFileSync(testJsonPath, "utf8"))




    it('should update the patient', () => {
      const initialState = { patient: null };

      // Apply the action to the reducer
      const newState = processManagerReducer(initialState, setFormValues(samplePatient.patient));

      // console.log(newState.patient)
      // Assert the new state
      expect(newState.patient).toEqual(samplePatient.patient);


      


    });


  
    // it('should replace existing patient data', () => {
    //   const initialState = { patient: null };

    //   // Apply the action to the reducer
    //   const newState = processManagerReducer(initialState, setFormValues(samplePatient));

    //   console.log(newState.patient?.piz)
    //   console.log(JSON.stringify(newState.patient, null, 2));
      
      
    //   // const updatedPatient = { ...samplePatient, name: 'Alice Smith' };
    //   // const newState = processManagerReducer(initialState, setFormValues(updatedPatient));
  
    //   // expect(newState.patientData).toEqual(updatedPatient);
    // });
  });


