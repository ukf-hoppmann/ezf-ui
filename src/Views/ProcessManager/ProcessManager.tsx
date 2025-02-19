import { Box, IconButton, List, ListItem, TextField } from "@mui/material"
import VisibilityIcon from '@mui/icons-material/Visibility';




interface HeaderElement {
    headerName: string
}


export default function ProcessManager() {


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

                {[0,1,2].map((value) => (createListElement({value})))}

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
    value: Number
}

function createListElement(props: ListElementProps) {
    const { value } = props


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
        key={value.toString()}
        >
            {prepareTextField("Process " + value)}
            {prepareTextField("Status " + value)}

            <IconButton>
                <VisibilityIcon />
            </IconButton>

        </ListItem>
    )
}