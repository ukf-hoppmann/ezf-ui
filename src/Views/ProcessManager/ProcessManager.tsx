import { IconButton, List, ListItem, TextField } from "@mui/material"
import { ColDef } from "ag-grid-community"
import { AgGridReact } from "ag-grid-react"
import { useState } from "react"
import VisibilityIcon from '@mui/icons-material/Visibility';


export default function ProcessManager() {


    const [colDefs] = useState<ColDef<String>[]>([
        {headerName: 'Process'},
        {headerName: "Status"},
        {headerName: ""}
    ])
    
    return (
        <>
            <List>
                {[0,1,2,3].map((value) => (createListElement({value})))}

            </List>
            {/* <AgGridReact 
                embedFullWidthRows={true}
                columnDefs={colDefs}
            /> */}
        </>

    )
}


interface ListElement {
    value: Number
}

function createListElement(props: ListElement) {
    const { value } = props

    return (
        <>
            <ListItem
            key={value}
            >
                <TextField>
                    Process Name
                </TextField>

                <TextField>
                    Status
                </TextField>

                <IconButton>
                    <VisibilityIcon />
                </IconButton>

            </ListItem>
        </>
    )
}