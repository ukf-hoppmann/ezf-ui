import { IPatientCore } from "../../Redux/Entities/CorePatientEntities";

export function extractPizFromPatientCore(param: IPatientCore | undefined) {
    if (param == null) return undefined;

    const val = param.identifiers.map((element) => {
      if (element.type === 'piz') return element.value;
    });
    return val[0];
  }