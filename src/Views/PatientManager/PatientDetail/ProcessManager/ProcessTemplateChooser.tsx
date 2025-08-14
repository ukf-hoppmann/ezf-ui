import { Button, Popover, Stack } from "@mui/material";
import { useEffect, useState } from "react";
import { IProcess } from "../../../../Redux/Entities/ProcessManagerEntities";



export interface ProcessTemplateChooserProps {
  templateList: IProcess[] | undefined
  setAnchorEl: (event: HTMLButtonElement | null) => void;
  anchorEl: HTMLButtonElement | null;
  onProcessSelection: (curProcess: IProcess) => void | Promise<void>
}

export default function ProcessTemplateChooserPopover(props: ProcessTemplateChooserProps) {
  // these hooks are needed in order to make a smooth size. Without the stack will shrink to it's default size before it will stop beein rendered
  const [width, setWidth] = useState(props.anchorEl?.clientWidth)
  useEffect(() => {
    if (props.anchorEl)
      setWidth(props.anchorEl.clientWidth)
  }, [props.anchorEl])


  

  return (
    <Popover
    open={Boolean(props.anchorEl)}
    onClose={() => props.setAnchorEl(null)}
    anchorEl={props.anchorEl}
    anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'left',
    }}
    >
      <Stack spacing={2} width={width}>
      {(props.templateList ?? []).map((curProcess: IProcess) => {
        return(
          <Button
            key={curProcess.process_id}
            size='small'
            variant='text'
            fullWidth
            onClick={() => {
                props.onProcessSelection(curProcess)
                props.setAnchorEl(null)
            }}
          >
            {curProcess.process_name}
          </Button>
        )
      })}
      </Stack>
    </Popover>
  )

}