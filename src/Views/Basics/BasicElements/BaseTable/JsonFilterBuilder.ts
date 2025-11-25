import { FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"
import { objectLogger } from "../../../../General/Logging/logger"
import { Column, Endrow, Filtering, Sorting, Startrow, TableFilterQuery, TableFilterRoot } from "../../../../Redux/Entities/FilterInterface"
import { ColDef } from "./BaseTable"

interface UrlFilterJsonBuilderProps {
    rowParams: IGetRowsParams
    isCount: boolean
    searchPrefix: string,
    colDefs: ColDef[]
}

export function createFilterJSON(params: UrlFilterJsonBuilderProps): string {
    /** 
    * Returns a URI consisting of 2 parts:
    * 1) URISearchPrefixes:
    *       search string parameters:
    *       table, filter & also pid if the process table is filtered
    *       Example: "table=patients&pid={pid}&filter="
    * 2) Filter parameter value:
    *       stringified and base64 encoded json containing
    *       filters, sorting, start row & end row
    *       according to {@link TableFilterQuery}
    */

    const { rowParams, isCount, searchPrefix, colDefs } = params

    let searchedTable: string = "table=patients"
    // searchPrefix == "table=patients" -> patient table -> no pid
    // searchPrefix == "pid={process_id}" -> process table -> pid 
    let pid: string = searchPrefix == "table=patients" ? "" : searchPrefix
    let filterModel = rowParams.filterModel
    let sortModel = isCount ? [] : rowParams.sortModel
    let startRow = null
    let endRow = null

    if (!isCount) {
        startRow = {
            type: "integer",
            description: "",
            minimum: rowParams.startRow == 0 ? rowParams.startRow : rowParams.startRow + 1
        }
        endRow = {
            type: "integer",
            description: "",
            maximum: rowParams.endRow
        }
    }

    console.clear()
    // console.log("sortingModel", rowParams.sortModel)
    console.log("filterModel", filterModel);
    console.log("filterModel", filterModel);

    let filtering: Filtering = createFilterColumns(searchPrefix, filterModel, colDefs)
    console.log("filteringObject", filtering)

    let sorting = createSorting(searchPrefix, sortModel)
    // console.log("sortingObject", sorting)

    let tableFilterQuery: TableFilterRoot = createTableFilterQueryObject(sorting, filtering, endRow, startRow)

    objectLogger({
        logObject: tableFilterQuery,
        message: "Table filter object",
        post: false
    })

    return tableFilterQueryObjectToString(tableFilterQuery, pid, searchedTable)

}




/**
 * 
 * @param sorting 
 * @param filtering 
 * @param endRow 
 * @param startRow 
 * @returns 
 */
export function createTableFilterQueryObject(sorting: Sorting | null, filtering: Filtering, endRow: Endrow | null, startRow: Startrow | null): TableFilterRoot {
    let tableFilterQuery: TableFilterQuery = {
        type: "object",
        properties: {
            sorting: sorting,
            filtering: filtering,
            endrow: endRow,
            startrow: startRow
        },
        required: []
    }
    return { "tablefilterquery": tableFilterQuery }
}

export function tableFilterQueryObjectToString(tableFilterQueryObject: TableFilterRoot, pid: string, table: string) {

    console.log(tableFilterQueryObject);
    let tableFilterQueryString = JSON.stringify(tableFilterQueryObject)
    console.log("tableFilterQueryJson", tableFilterQueryString);

    let tableFilterQueryStringBase64 = window.btoa(tableFilterQueryString);
    let tableURLStringPrefix = (pid != "" ? [table, pid, "filter="].join("&") : [table, "filter="].join("&"))
    let tableURIString = tableURLStringPrefix + tableFilterQueryStringBase64
    console.log("tableURIString", tableURIString);

    return tableURIString

}







function createFilterColumns(tableName: string, filterModel: FilterModel, colDefs: ColDef[]): Filtering {
    // filterModel -> filter object

    let filteringColumns: Column[] = []
    let conjunctions: string[] = []
    let columnFilters: FilterModel = filterModel
    let columnName: keyof FilterModel;


    objectLogger({
        logObject: columnFilters,
        message: "ColFilters",
        post:false
    })
    

    console.log("ColDefs", colDefs);

    for (columnName in columnFilters) {
        console.log("ColName: ", columnName);
        console.log("TableName", tableName);
        
        const curCol = colDefs.find((colDef) => colDef.colId === columnName)
        
        console.log("CurCol: ", curCol);

        if (!curCol){
            continue
        }
        
        let column: Column | undefined = undefined
        // Patient columns
        // Column in patient overview OR patient column in process overview
        // Patient column names in process overview have this format: patient.{column_name}
        if (tableName == "table=patients" || columnName.split(".")[0] == "patient") {
            column = {
                type: "name",
                table: "patients",
                pivot: tableName == "table=patients" ? columnName : columnName.split(".")[1],
                expression: filterObjectToSearchParameter(columnFilters[columnName], curCol.backendFieldType)
            }
        }
        // Process column in process overview
        else {
            console.log("ColFilter: ", columnFilters);
            console.log("Columnname");
            column = {
                type: "id",
                table: curCol?.backendFieldType,
                pivot: columnName,
                expression: filterObjectToSearchParameter(columnFilters[columnName], curCol.backendFieldType)
            }
        }
        if (column != undefined){
            filteringColumns.push(column)
        }
    }
    conjunctions = Array(filteringColumns.length > 0 ? filteringColumns.length - 1 : 0).fill("AND")

    return {
        type: "object",
        description: "",
        conjunctions: conjunctions,
        columns: filteringColumns
    }
}







function createSorting(searchPrefix: string, sortModel: SortModelItem[]): Sorting | null {
    // sortModel -> sorting object
    let sorting: Sorting | null = null
    // sortModel usually will have only 1 element since there cannot be more than 1 column sorted
    if (sortModel.length > 0) {
        var sortColumn0
        var type
        // patient table
        if (searchPrefix == "table=patients") {
            sortColumn0 = sortModel[0].colId
            type = "name"
        }
        // patient part in process table
        else if (sortModel[0].colId.includes("patient.")) {
            sortColumn0 = sortModel[0].colId.split(".")[1]
            type = "name"
        }
        // process part in process table
        else {
            sortColumn0 = sortModel[0].colId
            type = "id"
        }

        var sortType0 = sortModel[0].sort
        if (sortColumn0) {
            sorting = {
                type: type,
                column: sortColumn0,
                order: sortType0
            }
        }
    }
    return sorting

}







type IFilterType = 'text' | 'number' | 'date' | 'set';
interface IBaseCondition {
    filterType: IFilterType, 
    type: string, 
    filter: string
}
interface IDateCondition extends IBaseCondition {
    dateFrom: string
    dateTo: string
}



function filterObjectToSearchParameter(columnFilter: FilterModel, backendFieldType: string): string {

    objectLogger({
        logObject: columnFilter,
        message: "Column Filter: ",
        post: false
    })

    // compose a string from the column's filter(s) 
    // return example: contains+test+AND+contains+west

    let filterCondition: string = ""
    // check if operator exists 
    // => more than one filter on this column (e.g. "contains 'test' OR blank")

    if (columnFilter.operator) {
        let conditionArray: IBaseCondition[] = columnFilter.conditions
       filterCondition = conditionArray.map((condition: IBaseCondition) => prepareCondition(condition)).join("+AND+")


    // no operator 
    // => only one type and one filter (e.g. "not contains 'test'")
    } else {
        console.log("No operator", columnFilter);
        filterCondition = prepareCondition(columnFilter as IBaseCondition)
    }
    return filterCondition



    // if (columnFilter.operator) {
    //     let conditions: any[] = columnFilter.conditions

    //     if (columnFilter.filterType == "date") {
    //         filterConditions = dateCondition(conditions, columnFilter.operator)
    //     }
    //     // TODO: implement case "number" -> else = text
    //     else {
    //         filterConditions = conditions.flatMap(
    //             con => con.filter ? [con.type, con.filter].join("+") : [con.type]).join("+" + columnFilter.operator + "+")
    //     }
    //     return filterConditions
    // }
    // // no operator 
    // // => only one type and one filter (e.g. "not contains 'test'")
    // else {
    //     let condition
    //     if (columnFilter.filterType == "date") {
    //         condition = dateCondition([columnFilter])
    //     }
    //     // text type filter
    //     else {
    //         let type: string = columnFilter.type
    //         let filter: string = columnFilter.filter
    //         condition = filter ? filterConditions.concat(type).concat("+").concat(filter) : filterConditions.concat(type)
    //     }

    //     return condition
    // }
}





function prepareCondition(condition: IBaseCondition): string {

    // handel case that condition is of type date
    switch (condition.filterType) {
        case 'date':
            return dateCondition(condition as IDateCondition)
        
        case 'number':
        case 'text':
        case "set":
        default:
            return baseCondition(condition)
    }
}



function baseCondition(condition: IBaseCondition): string {
    
    console.log("STRING CONDITION: ", condition);

    if (!condition.filter) return boolCondition(condition)
    return condition.type + "+" + condition.filter

    // TODO: Why the if filter 
    // return filterConditions.concat(condition.type).concat("+").concat(condition.filter) : filterConditions.concat(type)

}

function boolCondition(condition: IBaseCondition): string {
    // this breaks on purpose not a bool filter yet
    return "equals+" + condition.type
}



function dateCondition(condition: IDateCondition): string {

    // console.log("DateCondition: ", condition);

    let dateFilter: string = ""

    console.log("Date:", condition.dateFrom);
    

    // check if "Between" is chosen -> multiple dates are given
    if (condition.type === "inRange") {
        dateFilter = "greaterThanOrEqual+"
            + new Date(condition.dateFrom).toISOString().split('T')[0]
            + "+AND+lessThanOrEqual+" 
            + new Date(condition.dateTo).toISOString().split('T')[0]
    
    // if not "Between" => all other conditions with only a single date
    } else {
        dateFilter = condition.type + "+" + new Date(condition.dateFrom).toISOString().split('T')[0]
    }

    return dateFilter


}




// function dateCondition(conditions: any, operator = null): string {

//     let columnCondition: string[] = []
//     let con: any
//     for (con in conditions) {
//         let conditionObject = conditions[con]
//         if (conditionObject.dateFrom) {
//             if (conditionObject.dateTo) {
//                 // if theres a dateTo -> between 2 dates (dateFrom & dateTo)
//                 columnCondition.push(["greaterThanOrEqual", conditionObject.dateFrom.split(" ")[0], "AND",
//                     "lessThanOrEqual", conditionObject.dateTo.split(" ")[0]].join("+"))
//             }
//             else {
//                 columnCondition.push([conditionObject.type, conditionObject.dateFrom.split(" ")[0]].join("+"))
//             }
//         }
//         else {
//             columnCondition.push(conditionObject.type)
//         }
//     }
//     if (operator) {
//         return columnCondition.join("+" + operator + "+")
//     }
//     else {
//         return columnCondition[0]
//     }

// }