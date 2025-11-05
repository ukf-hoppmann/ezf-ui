import { FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"
import { TableFilterQuery, Filtering, Column, Startrow, Endrow, Sorting } from "../../../../Redux/Entities/FilterInterface"
import { ColDef } from "./BaseTable"
import Buffer from "Buffer"

interface UrlFilterJsonBuilderProps {
    rowParams: IGetRowsParams
    filterOnly: boolean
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

    const { rowParams, filterOnly, searchPrefix, colDefs } = params

    let table: string = "table=patients"
    // searchPrefix != "table=patients" -> process table -> we need the processes' pid
    let pid: string = searchPrefix != "table=patients" ? searchPrefix : ""
    let filterModel = rowParams.filterModel
    let sortModel = filterOnly ? [] : rowParams.sortModel

    let startRow: Startrow = {
        type: "integer",
        description: "",
        minimum: rowParams.startRow == 0 ? rowParams.startRow : rowParams.startRow + 1
    }
    let endRow: Endrow = {
        type: "integer",
        description: "",
        maximum: rowParams.endRow
    }

    console.log("sortingModel", rowParams.sortModel)
    console.log("filterModel", filterModel);

    let filtering: Filtering = createFilterColumns(searchPrefix, filterModel, colDefs)
    console.log("filteringObject", filtering)

    let sorting = createSorting(searchPrefix, sortModel)
    console.log("sortingObject", sorting)

    let tableFilterQuery: TableFilterQuery = createTableFilterQueryObject(sorting, filtering, endRow, startRow)

    let tableFilterQueryObject = {
        "tablefilterquery": tableFilterQuery
    }

    console.log(tableFilterQuery);

    let tableFilterQueryString = JSON.stringify(tableFilterQueryObject)
    console.log("tableFilterQueryJson", tableFilterQueryString);

    let tableFilterQueryStringBase64 = Buffer.Buffer.from(tableFilterQueryString, 'utf-8').toString('base64');
    let tableURLStringPrefix = (pid != "" ? encodeURIComponent([table, pid, "filter="].join("&")) : encodeURIComponent([table, "filter="].join("&")))
    let tableURIString = decodeURIComponent(tableURLStringPrefix) + tableFilterQueryStringBase64
    console.log("tableURIString", tableURIString);
    

    return tableURIString

}


export function createTableFilterQueryObject(sorting: Sorting | null, filtering: Filtering, endRow: Endrow, startRow: Startrow): TableFilterQuery {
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
    return tableFilterQuery
}

export function tableFilterQueryObjectToString(tableFilterQueryObject: TableFilterQuery, pid: string, table: string) {
    
    let tableFilterQueryString = JSON.stringify(tableFilterQueryObject)
    console.log("tableFilterQueryJson", tableFilterQueryString);

    let tableFilterQueryStringBase64 = Buffer.Buffer.from(tableFilterQueryString, 'utf-8').toString('base64');
    let tableURLStringPrefix = (pid != "" ? encodeURIComponent([table, pid, "filter="].join("&")) : encodeURIComponent([table, "filter="].join("&")))
    let tableURIString = decodeURIComponent(tableURLStringPrefix) + tableFilterQueryStringBase64
    console.log("tableURIString", tableURIString);
    
    return tableURIString

}


function createFilterColumns(tableName: string, filterModel: any, colDefs: ColDef[]): Filtering {
    // filterModel -> filter object

    let filtering: Filtering | undefined = undefined
    let filteringColumns: Column[] = []
    let conjunctions: string[] = []
    let columnFilters = filterModel
    let columnName: keyof FilterModel;

    for (columnName in columnFilters) {
        let column: Column
        if (columnName.split(".")[0] == "patient" || tableName == "table=patients") {
            column = {
                type: "name",
                table: "patients",
                pivot: columnName.split(".")[1],
                expression: filterObjectToSearchParameter(columnName, columnFilters[columnName])
            }
        }
        else {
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
                expression: filterObjectToSearchParameter(columnName, columnFilters[columnName])
            }
        }
        filteringColumns.push(column)
    }
    conjunctions = Array(filteringColumns.length > 0 ? filteringColumns.length - 1 : 0).fill("AND")

    filtering = {
        type: "object",
        description: "",
        conjunctions: conjunctions,
        columns: filteringColumns
    }

    return filtering
}

function createSorting(searchPrefix: string, sortModel: SortModelItem[]): Sorting | null {
    // sortModel -> sorting object
    let sorting: Sorting | null = null
    // sortModel usually will have only 1 element since there cannot be more than 1 column sorted
    if (sortModel.length > 0) {
        var sortColumn0
        var type
        // patient table
        if (searchPrefix == "table=patients"){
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



function filterObjectToSearchParameter(columnName: string, columnFilter: any): string {
    // compose a string from the column's filter(s) 
    // return example: contains+test+AND+contains+west

    let filterConditions: string = ""

    // operator exists 
    // => more than one filter on this column (e.g. "contains 'test' OR blank")
    if (columnFilter.operator) {
        let conditions: any[] = columnFilter.conditions

        if (columnFilter.filterType == "date") {
            filterConditions = dateCondition(columnFilter, conditions, columnFilter.operator)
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
            condition = dateCondition(columnFilter, [columnFilter])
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

function dateCondition(columnFilter: any, conditions: any, operator = null): string {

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


function numberCondition(columnFilter: any) {

    let conditions = columnFilter.conditions
    let columnCondition = []
    let con: any
    columnCondition = []
    for (con in conditions) {
        let conditionObject = conditions[con]
        if (conditionObject.filter) {
            if (conditionObject.filterTo) {
                // if theres a filterTo -> between 2 dates (filter & filterTo)
                columnCondition.push(["greaterThanOrEqual", conditionObject.filter, "AND",
                    "lessThanOrEqual", conditionObject.filterTo].join("+"))
            }
            else {
                console.log("filter")
                console.log(conditionObject.filter.split(" ")[0])
                columnCondition.push([conditionObject.type, conditionObject.filter].join("+"))
            }
        }
        else {
            columnCondition.push([conditionObject.type])
        }
    }
    console.log("conition", columnCondition);
    return columnCondition
}

function mapFilterType(filterType: string) {

    if (filterType == "text") {
        return "str"
    }
    else {
        return filterType
    }


}
