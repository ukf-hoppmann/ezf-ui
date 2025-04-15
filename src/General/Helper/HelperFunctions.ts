import { PatientCore } from "../../Redux/Entities/CorePatientEntities";

export function extractPizFromPatientCore(param: PatientCore | undefined) {
    if (param == null) return undefined;

    const val = param.identifiers.map((element) => {
      if (element.type === 'piz') return element.value;
    });
    return val[0];
  }