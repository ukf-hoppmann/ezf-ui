import { IPatientCore } from "../../Redux/Entities/CorePatientEntities";

export function extractPizFromPatientCore(param: IPatientCore | undefined) {
  if (param == null) return undefined;

  const val = param.identifiers.find((element) => {
  if (element.type === 'piz') return element.value;
  });
  
  if (val)
    return val.value
  else
    return undefined
  }