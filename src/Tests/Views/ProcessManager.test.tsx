import * as path from 'path';
import { readFileSync } from 'fs'


describe('processTrackerSlice - setPatient', () => {
    const testJsonPath = path.resolve(process.cwd(), "../EZF-Backend/TestData/ProcessTracker/ExampleForms1.json");
    const samplePatient = JSON.parse(readFileSync(testJsonPath, "utf8"))




    it('should update the patient', () => {
      // const initialState = { patient: null, process: null, form: null };
    });

  });


