import { AddCircle } from "@mui/icons-material";
import { Button, Grid2, Popover, Stack } from "@mui/material"
import { useEffect, useState } from "react";
import { Process } from "../../../Redux/Entities/ProcessManagerEntities";



export default 


function ProcessTemplateChooser() {

    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const isOpen = Boolean(anchorEl);

  
    const handleNewProcessClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      setAnchorEl(event.currentTarget);
    }

    useEffect
  


    return (
        <>
            <Button 
            variant='contained'
            onClick={handleNewProcessClick}
            startIcon={<AddCircle />}
            >
                New Process
            </Button>

            <TemplatePopover 
                isOpen={isOpen}
                anchorEl={anchorEl}
                setAnchorEl={setAnchorEl}
            />

        
        {/* <Popover
            open={isOpen}
            onClose={() => setAnchorEl(null)}
            anchorReference="none"

            sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}

            // anchorEl={anchorEl}
            // anchorOrigin={{
            //     vertical: 'bottom',
            //     horizontal: 'left',
            // }}
        >
            <h1>Choose Process Template</h1>

        </Popover> */}
        </>
    );

}



interface TemplatePopoverProps {
    isOpen: boolean;
    anchorEl: HTMLButtonElement | null;
    setAnchorEl: (event: HTMLButtonElement | null) => void;
}

function TemplatePopover(props: TemplatePopoverProps) {

    // const [templateList, setTemplateList] = useState<Process[]>([])

    // useEffect(() => {
    //     if (props.isOpen){
    //         const { data } = useGetProcessTemplateListQuery()
    //         if (data) {
    //             setTemplateList(data)
    //         }
    //     }
    // }
    // , [props.isOpen])


    return (
        <Popover
                open={props.isOpen}
                onClose={() => props.setAnchorEl(null)}
                anchorReference="none"

                sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}

                // anchorEl={anchorEl}
                // anchorOrigin={{
                //     vertical: 'bottom',
                //     horizontal: 'left',
                // }}
            >
                <Stack>
                </Stack>
                {/* <Stack>
                    {templateList.map((element) => createListElement({element}))}
                </Stack> */}

            </Popover>
    )
}


interface ListElementProps {
    element: Process;
  }
function createListElement(props: ListElementProps) {
  
    return(
  
          <Button
            key={props.element.process_id}
            size='small'
            variant='text'
          >
            <Grid2 container>
              <Grid2 size={6}>
                {props.element.process_name}
              </Grid2>
              <Grid2 size={6}>
                {props.element.process_id}
              </Grid2>
            </Grid2>
          </Button>
    )
  
  }
  
  