// import { Box, Button, Popover, Stack } from "@mui/material";
// import { useEffect, useState } from "react";
// import { createNewProcess, IForm, IProcess } from "../../Redux/Entities/ProcessManagerEntities";
// import { useLazyGetFormByIdQuery, useLazyGetProcessByIdQuery, useLazyGetTemplateProcessListQuery } from "../../Redux/PatientManager/PatientManagerApi";


// interface ProcessBuilderHeaderProps {    
//     setProcessTemplate: (template: IProcess) => void;
// }

// export default function ProcessBuilderHeader(props: ProcessBuilderHeaderProps) {
//         const { setProcessTemplate } = props;
//         const [ fetchTemplateList, { data: fetchedTemplateList } ] = useLazyGetTemplateProcessListQuery();
//         const [ fetchProcess ] = useLazyGetProcessByIdQuery();
//         const [ fetchForm ] = useLazyGetFormByIdQuery();
//         const [templateList, setTemplateList] = useState<IProcess[]>([])
//         const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
//         const [chosenProcess, setChosenProcess] = useState<IProcess>(createNewProcess());

//         useEffect(() => {
//             console.log("Chosen process updated:", chosenProcess);
            
//             if (chosenProcess.process_id) {
//                 buildFullProcess({ process: chosenProcess, fetchProcess, fetchForm }).then((fullProcess) => {
//                     setProcessTemplate(fullProcess);
//                 });
//             } else {
//                 setProcessTemplate(createNewProcess());
//             }
//         }, [chosenProcess]);

//         // useEffect(() => {
//         //     if (fetchedTemplateList != null && fetchedTemplateList.length > 0) {
//         //         const tmpList = [
//         //             newProcess,
//         //             ...fetchedTemplateList
//         //         ];
//         //         setTemplateList(tmpList);
//         //     }
//         // }, [fetchedTemplateList])

        


//     return (
//         <Box>
//             <Button
//                 variant="contained"
//                 onClick={(event) => {
//                     setAnchorEl(event.currentTarget);
//                     fetchTemplateList();
//                 }}
//             > Choose template </Button>

//             {/* Popover for template selection */}
//             <TemplatePopover
//                 templateList={templateList}
//                 setAnchorEl={setAnchorEl}
//                 anchorEl={anchorEl}
//                 setCurrentProcess={setChosenProcess}
//             />
//         </Box>
//     );
// }


// interface TemplatePopoverProps {
//   templateList: IProcess[] | undefined
//   setAnchorEl: (event: HTMLButtonElement | null) => void;
//   anchorEl: HTMLButtonElement | null;
//   setCurrentProcess: (curProcess: IProcess) => void
// }

// function TemplatePopover(props: TemplatePopoverProps) {

//   // these hooks are needed in order to make a smooth size. Without the stack will shrink to it's default size before it will stop beein rendered
//   const [width, setWidth] = useState(props.anchorEl?.clientWidth)
//   useEffect(() => {
//     if (props.anchorEl)
//       setWidth(props.anchorEl.clientWidth)
//   }, [props.anchorEl])
  

//   return (
//     <Popover
//     open={Boolean(props.anchorEl)}
//     onClose={() => props.setAnchorEl(null)}
//     anchorEl={props.anchorEl}
//     anchorOrigin={{
//         vertical: 'bottom',
//         horizontal: 'left',
//     }}
//     >
//       <Stack spacing={2} width={width}>
//       {(props.templateList ?? []).map((element: IProcess) => {
//         return(
//           <Button
//             key={element.process_id}
//             size='small'
//             variant='text'
//             fullWidth
//             onClick={() => {
//               props.setAnchorEl(null)
//               props.setCurrentProcess(element)
//             }}
//           >
//             {element.process_name}
//           </Button>
//         )
//       })}
//       </Stack>
//     </Popover>
//   )

// }



// const newProcess = {
//     process_id: "",
//     process_name: "New Process",
//     forms: [] as IForm[],
// } as IProcess;



// /* * Function to build a full process object by fetching the process and its forms.
//  * @param props - Contains the process to build and the fetch functions.
//  * @returns A promise that resolves to the full process object.
//  */


// interface BuildFullProcessProps {
//     process: IProcess;  
//     fetchProcess: ReturnType<typeof useLazyGetProcessByIdQuery>[0],
//     fetchForm: ReturnType<typeof useLazyGetFormByIdQuery>[0]
// }

// async function buildFullProcess(props: BuildFullProcessProps): Promise<IProcess>{
//     const { process, fetchProcess, fetchForm } = props;

//     let fullProcess = {} as IProcess;

//     if (process.process_id) {
//         // console.log("Fetching process data for ID:", process.process_id);
//         const fetchedProcessData = await fetchProcess({ fetchId: process.process_id, isTemplate: true }).unwrap();
//         // console.log("Fetched process data:", fetchedProcessData);
//         fullProcess = structuredClone(fetchedProcessData);
//     }

//     if (fullProcess.forms && fullProcess.forms.length > 0) {
//         let formList = [] as IForm[];

//         for (const form of fullProcess.forms) {
//             const fetchedFormData = await fetchForm({ isTemplate: true, fetchId: process.process_id, formId: form.form_id }).unwrap();
//             formList.push(structuredClone(fetchedFormData));
//         }
//         fullProcess.forms = formList;
//     } else {
//         fullProcess.forms = [];
//     }

//     return fullProcess;
// }