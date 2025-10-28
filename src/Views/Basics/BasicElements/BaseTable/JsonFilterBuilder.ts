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

export function createFilterJSON(params: UrlFilterJsonBuilderProps) {

    const { rowParams, filterOnly, searchPrefix, colDefs } = params

    let table: string = "table=patients"
    // searchPrefix != "table=patients" -> process table -> pid
    let pid: string = searchPrefix != "table=patients" ? searchPrefix : ""
    let filterModel = rowParams.filterModel
    let sortModel = filterOnly ? [] : rowParams.sortModel
    let startRow: Startrow = {
        type: "integer",
        description: "",
        minimum: rowParams.startRow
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

    let sorting = createSorting(sortModel)
    console.log("sorting", sorting)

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

    let tableFilterQueryObject = {
        "tablefilterquery": tableFilterQuery
    }


    console.log(tableFilterQuery);

    let tableFilterQueryString = JSON.stringify(tableFilterQueryObject)
    console.log("tableFilterQuery", tableFilterQueryString);

    let tableFilterQueryStringURIEncoded = encodeURI(JSON.stringify(tableFilterQueryObject))
    // console.log("tableFilterQueryURIEncoded", tableFilterQueryStringURIEncoded);

    let tableFilterQueryStringBase64 = Buffer.Buffer.from(tableFilterQueryString, 'utf-8').toString('base64');
    // console.log("tableFilterQueryStringBase64", tableFilterQueryStringBase64);

    let tableURLStringPrefix
    if (pid != "") {
        tableURLStringPrefix = encodeURIComponent([table, pid, "filter="].join("&"))
    }
    else {
        tableURLStringPrefix = encodeURIComponent([table, "filter="].join("&"))
    }

    // let tableURIStringWithoutBase64 = tableURLStringPrefix + tableFilterQueryStringURIEncoded
    let tableURIString = decodeURIComponent(tableURLStringPrefix) + tableFilterQueryStringBase64
    let tableURIString2 = tableURLStringPrefix + encodeURIComponent(tableFilterQueryStringBase64)

    console.log("tableURIString", tableURIString);
    console.log("tableURIStringURIencoded", tableURIString2);
    // console.log("tableURIStringWithoutBase64", tableURIStringWithoutBase64);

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
        if (columnName.split(".")[0] == "patient") {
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

function createSorting(sortModel: SortModelItem[]): Sorting | null {
    // sortModel -> sorting object
    let sorting: Sorting | null = null
    // sortModel usually will have only 1 element since there cannot be more than 1 column sorted
    if (sortModel.length > 0) {
        var sortColumn0
        if (sortModel[0].colId.includes("patient.")) {
            sortColumn0 = sortModel[0].colId.split(".")[1]
        }
        else {
            sortColumn0 = sortModel[0].colId
        }
        var sortType0 = sortModel[0].sort

        if (sortColumn0) {
            sorting = {
                type: "object",
                description: "",
                sortaction: "inline",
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
        let condition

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
