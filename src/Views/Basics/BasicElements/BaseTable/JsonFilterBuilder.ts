import { _ColumnFilterModule, FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"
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

    let table: string = "table=patients"
    // searchPrefix != "table=patients" -> process table -> we need the processes' pid
    let pid: string = searchPrefix != "table=patients" ? searchPrefix : ""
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

    return tableFilterQueryObjectToString(tableFilterQuery, pid, table)

}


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

    // console.log(tableFilterQueryObject);
    let tableFilterQueryString = JSON.stringify(tableFilterQueryObject)
    // console.log("tableFilterQueryJson", tableFilterQueryString);

    let tableFilterQueryStringBase64 = window.btoa(tableFilterQueryString);
    let tableURLStringPrefix = (pid != "" ? [table, pid, "filter="].join("&") : [table, "filter="].join("&"))
    let tableURIString = tableURLStringPrefix + tableFilterQueryStringBase64
    // console.log("tableURIString", tableURIString);

    return tableURIString

}







function createFilterColumns(tableName: string, filterModel: any, colDefs: ColDef[]): Filtering {
    // filterModel -> filter object

    let filteringColumns: Column[] = []
    let conjunctions: string[] = []
    let columnFilters = filterModel
    let columnName: keyof FilterModel;


    objectLogger({
        logObject: colDefs,
        message: "ColDef",
        post:false
    })
    

    for (columnName in columnFilters) {
        console.log("ColName: ", columnName);
        console.log("TableName", tableName);
        
        
        let column: Column

        // check if it is real table (contains ".")
        // or is part of a form (contains plain uuid)

        if (columnName.split(".").length > 1){
            console.log("table");
            
        } else {
            console.log("Form");
            
        }


        // Patient overview
        if (columnName.split(".")[0] == "patient") {
            column = {
                type: "name",
                table: "patients",
                pivot: columnName.split(".")[1],
                expression: filterObjectToSearchParameter(columnFilters[columnName])
            }
        }
        // Patient column in patient overview
        else if (tableName == "table=patients") {
            column = {
                type: "name",
                table: "patients",
                pivot: columnName,
                expression: filterObjectToSearchParameter(columnFilters[columnName])
            }
        }
        // Process column in process overview
        else {
            console.log("ColFilter: ", columnFilters);
            
            let columnDataType: string = "text"
            for (let colDef in colDefs) {
                if (colDefs[colDef].colId == columnName && colDefs[colDef].context) {
                    columnDataType = colDefs[colDef].context
                }
            }
            column = {
                type: "id",
                table: mapFilterType(columnDataType),
                pivot: columnName,
                expression: filterObjectToSearchParameter(columnFilters[columnName])
            }
        }
        filteringColumns.push(column)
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



function filterObjectToSearchParameter(columnFilter: any): string {
    // compose a string from the column's filter(s) 
    // return example: contains+test+AND+contains+west

    let filterConditions: string = ""

    // operator exists 
    // => more than one filter on this column (e.g. "contains 'test' OR blank")
    if (columnFilter.operator) {
        let conditions: any[] = columnFilter.conditions

        if (columnFilter.filterType == "date") {
            filterConditions = dateCondition(conditions, columnFilter.operator)
        }
        // TODO: implement case "number" -> else = text
        else {
            filterConditions = conditions.flatMap(
                con => con.filter ? [con.type, con.filter].join("+") : [con.type]).join("+" + columnFilter.operator + "+")
        }
        return filterConditions
    }
    // no operator 
    // => only one type and one filter (e.g. "not contains 'test'")
    else {
        let condition
        if (columnFilter.filterType == "date") {
            condition = dateCondition([columnFilter])
        }
        // text type filter
        else {
            let type: string = columnFilter.type
            let filter: string = columnFilter.filter
            condition = filter ? filterConditions.concat(type).concat("+").concat(filter) : filterConditions.concat(type)
        }

        return condition
    }
}

function dateCondition(conditions: any, operator = null): string {

    let columnCondition: string[] = []
    let con: any
    for (con in conditions) {
        let conditionObject = conditions[con]
        if (conditionObject.dateFrom) {
            if (conditionObject.dateTo) {
                // if theres a dateTo -> between 2 dates (dateFrom & dateTo)
                columnCondition.push(["greaterThanOrEqual", conditionObject.dateFrom.split(" ")[0], "AND",
                    "lessThanOrEqual", conditionObject.dateTo.split(" ")[0]].join("+"))
            }
            else {
                columnCondition.push([conditionObject.type, conditionObject.dateFrom.split(" ")[0]].join("+"))
            }
        }
        else {
            columnCondition.push(conditionObject.type)
        }
    }
    if (operator) {
        return columnCondition.join("+" + operator + "+")
    }
    else {
        return columnCondition[0]
    }

}


function mapFilterType(filterType: string) {

    if (filterType == "text") {
        return "str"
    }
    else {
        return filterType
    }


}
