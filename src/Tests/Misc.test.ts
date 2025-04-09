

test("first", () => {

    
    
    
    const routeInformations = {
        patientTable: {name: "Overview", path: "Overview"},
        singlePatient: {name: "Patient Detail", path: "PatientDetail"},
        // processManager: {name: 'ProcessManager',class: ProcessManager},
        // patientManager: {name: "PatientManager", class: PatientManagerRootLayout},
    } 
    

    interface IRouteInformations{
        key: string
        name: string,
        path: string,
        // class: any
    }
    const routeList = () => {
        let routeList: IRouteInformations[] = []
        Object.entries(routeInformations).map(([key, value])=> {
            routeList.push(
                // {name: value.name, path: value.path, class: value.class}
                {key: key, name: value.name, path: value.path}
            )
        })
        return routeList
    }
    
    console.log(routeInformations)
    console.log(routeList())

})