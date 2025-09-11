import { Paper } from "@mui/material";
import React from "react";


interface IHeaderElement {
    view: React.ReactNode
}

export default function HeaderElement({view}: IHeaderElement) {


    console.log(view);
    
    return (
        <Paper
            aria-label="HeaderElement"
            elevation={1}
            sx={{
                alignItems: 'center',
                py: 0.5,
                minHeight: '65px'
            }}
            children={view}
        />
    )
}