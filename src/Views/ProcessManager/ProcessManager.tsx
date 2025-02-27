import { Box, IconButton, List, ListItem, TextField } from "@mui/material"
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useGetProcessListQuery } from "../../Redux/Api/ProcessManager/ProcessManagerApi";
import { Process } from "../../Redux/Api/Entities/ProcessManagerEntities";




interface HeaderElement {
    headerName: string
}


export default function ProcessManager() {

    const { data: processListData } = useGetProcessListQuery("12345678");


    const openProcessButtonAction = (processId: string) => {
        console.log("Load Process: " + processId)
    }




    const colHeader: HeaderElement[] = [
        {headerName: 'Process'},
        {headerName: "Status"},
        {headerName: ""}
    ]
    
    return (
        <Box
            sx={{background: "white"}}
        >
            <List>
                <ListHeader headerList={colHeader} />
                {processListData?.processes.map((element: Process) => (createListElement({element, openProcessButtonAction})) )}


            </List>
        </Box>

    )
}




interface ListHeaderProps {
    headerList: HeaderElement[]
}


function ListHeader (props: ListHeaderProps) {
    
    const {headerList} = props

    return (
        <ListItem>
            {headerList.map((element) => (
                <TextField
                    value={element.headerName}
                    key={element.headerName}
                    variant="standard"
                    slotProps={{
                        input: {
                            disableUnderline: true
                        }
                    }}    
                />

            ))}
        </ListItem>
    )


}





interface ListElementProps {
    element: Process,
    openProcessButtonAction: (processId: string) => void
}

function createListElement(props: ListElementProps) {
    const { element, openProcessButtonAction } = props


    function prepareTextField(value: string) {
        return (
            <TextField 
                value={value}
                variant="standard"
                slotProps={{
                    input: {
                        readOnly: true
                    }
                }}
            />
        )
    }


    return (
        <ListItem
        key={element.process_id}
        >
            {prepareTextField(element.process_name)}
            {prepareTextField(element.process_id)}

            <IconButton
                onClick={() => openProcessButtonAction(element.process_id)}
            >
                <VisibilityIcon />
            </IconButton>

        </ListItem>
    )
}