import { FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"
import { TableFilterQuery, Filtering, Column, Startrow, Endrow, Sorting } from "../../../../Redux/Entities/FilterInterface"
import { ColDef } from "./BaseTable"
import Buffer from "buffer"

interface UrlSearchParameterBuilderProps {
  rowParams: IGetRowsParams
  filterOnly: boolean
  searchPrefix: string
}

interface UrlFilterJsonBuilderProps {
  rowParams: IGetRowsParams
  filterOnly: boolean
  searchPrefix: string,
  colDefs: ColDef[]
}


export function createFilterJSON(params: UrlFilterJsonBuilderProps) {

  const { rowParams, filterOnly, searchPrefix, colDefs } = params

  let table: string = searchPrefix
  let pid: string = ""

  if (searchPrefix != "table=patients") {
    table = "table=patients"
    pid = searchPrefix
  }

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

  // tableFilterQueryObject = { "tablefilterquery": { "type": "object", "properties": { "sorting": null, "filtering": { "type": "object", "description": "", "conjunctions": [], "columns": [{ "type": "name", "table": "patients", "pivot": "last_name", "expression": "contains+a" }] }, "endrow": { "type": "integer", "description": "", "maximum": 100 }, "startrow": { "type": "integer", "description": "", "minimum": 0 } }, "required": [] } }
  //   tableFilterQueryObject = {
  //   "tablefilterquery": {
  //     "type": "object",
  //     "properties": {
  //       "sorting": {
  //         "type": "object",
  //         "description": "Sort columns in ascending or descending order. Example: sorting=first_name+desc",
  //         "sortaction": "inline",
  //         "column": "primary_hospital_id",
  //         "order": "asc"
  //       },
  //       "filtering": {
  //         "type": "object",
  //         "description": "Specified how the colums conjuncted. Example: filtering=piz OR first_name OR last_name",
  //         "conjunctions": ["AND", "AND", "AND", "AND", "AND"],
  //         "columns": [
  //           {
  //             "type": "name",
  //             "table": "patients",
  //             "pivot": "primary_hospital_id",
  //             "expression": "contains+15+AND+contains+2"
  //           },
  //           {
  //             "type": "name",
  //             "table": "patients",
  //             "pivot": "last_name",
  //             "expression": "blank+OR+contains+sch"
  //           },
  //           {
  //             "type": "name",
  //             "table": "patients",
  //             "pivot": "date_of_birth",
  //             "expression": "contains+19+OR+contains+69"
  //           },
  //           {
  //             "type": "id",
  //             "table": "str",
  //             "pivot": "4736D507-6B6E-49EA-9F8B-11F700DC9E06",
  //             "expression": "contains+Alles"
  //           },
  //           {
  //             "type": "id",
  //             "table": "date",
  //             "pivot": "9AD93169-7EFC-4F64-81EB-EB6EFD8C7831",
  //             "expression": "after+2025-03-12+AND+before+2025-04-18"
  //           },
  //           {
  //             "type": "id",
  //             "table": "enum",
  //             "pivot": "48800870-649E-4C0B-A578-77505E073F83",
  //             "expression": "contains+TSO500"
  //           }
  //         ]
  //       },
  //       "startrow": {
  //         "type": "integer",
  //         "description": "Starting row number for pagination. Example: startrow={min}",
  //         "minimum": 0
  //       },
  //       "endrow": {
  //         "type": "integer",
  //         "description": "Ending row number for pagination. Example: endrow={max}",
  //         "maximum": 100
  //       }
  //     },
  //     "required": []
  //   }
  // }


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

  return tableFilterQueryStringURIEncoded

}

function createFilterColumns(tableName: string, filterModel: any, colDefs: ColDef[]): Filtering {


  // filterModel -> urlParameters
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

  // parameter filtercols indicates which columns have active filters
  // if (filterCols.length > 0) {
  //   urlParameters.push("filtercols=[".concat(filterCols.join(",")).concat("]"))
  // }

  // urlParameters.push(...filterParameters)
}


function createSorting(sortModel: SortModelItem[]): Sorting | null {
  // sortModel -> url parameters
  let sorting: Sorting | null = null
  // sortModel usually will have only 1 element since there cannot be more than 1 column sorted
  if (sortModel.length > 0) {
    var sortColumn0 = sortModel[0].colId.split(".")[1]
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


export function createUrlWithSearchParameters(params: UrlSearchParameterBuilderProps) {

  const { rowParams, filterOnly, searchPrefix } = params

  let filterModel = rowParams.filterModel
  let sortModel = filterOnly ? [] : rowParams.sortModel
  let startRow = rowParams.startRow
  let endRow = rowParams.endRow

  // build base url string
  // let urlParameterQuery: string = "?query="
  let urlParameters: string[] = []
  urlParameters.push(searchPrefix)

  // add all required parameters to urlParameters array
  addSortParameters(urlParameters, sortModel)
  addFilterParameters(urlParameters, filterModel)
  !filterOnly && addRowParameters(urlParameters, startRow, endRow)

  // encode url string
  // let urlencoding = encodeURIComponent(urlParameters.join("&"));  // important for running correctly !!(added from GKO)
  // let UrlParameterQuery = urlParameterQuery.concat(urlencoding)
  // console.log(UrlParameterQuery);

  // console.log(urlParameters.join("&"));
  // let urlNoEncoding = urlParameters.join("&")
  // let UrlParameterQueryNotEncoded = urlParameterQuery.concat(urlNoEncoding)
  // console.log("URL >>>>>>>>>>>");
  // console.log(UrlParameterQueryNotEncoded);
  // console.log("<<<<<<<<<<<<<<<<");

  return urlParameters.join("&")

}

function addSortParameters(urlParameters: string[], sortModel: SortModelItem[]): void {
  // sortModel -> url parameters
  let sortParameters: string = ""
  // sortModel usually will have only 1 element since there cannot be more than 1 column sorted
  if (sortModel.length > 0) {
    var sortColumn0 = sortModel[0].colId
    var sortType0 = sortModel[0].sort

    if (sortColumn0) {
      sortParameters = "sortcols=".concat(sortColumn0).concat("+").concat(sortType0 as string)
      urlParameters.push(sortParameters)
    }
  }
}





function addFilterParameters(urlParameters: string[], filterModel: any): void {

  // filterModel -> urlParameters
  let columnFilters = filterModel
  let columnName: keyof FilterModel;
  let filterParameters: string[] = []
  var filterCols: string[] = []

  for (columnName in columnFilters) {
    filterCols.push(columnName)
    filterParameters.push(filterObjectToSearchParameter(columnName, columnFilters[columnName]))
  }

  // parameter filtercols indicates which columns have active filters
  if (filterCols.length > 0) {
    urlParameters.push("filtercols=[".concat(filterCols.join(",")).concat("]"))
  }

  urlParameters.push(...filterParameters)
}



function filterObjectToSearchParameter(columnName: string, columnFilter: any): string {
  // compose a string from the column's filter(s) 
  // example: contains+test+AND+contains+west

  let filterConditions: string = ""

  // operator exists 
  // => more than one filter on this column (e.g. "contains 'test' OR blank")
  if (columnFilter.operator) {
    console.log("operator exists")
    let conditions: any[] = columnFilter.conditions
    let condition

    if (columnFilter.filterType == "date") {
      filterConditions = dateCondition(columnFilter, conditions, columnFilter.operator)
    }
    // TODO: implement case number -> else = text
    else {
      filterConditions = conditions.flatMap(
        con => con.filter ? [con.type, con.filter].join("+") : [con.type]).join("+" + columnFilter.operator + "+")
      console.log("condition", condition);
    }
    console.log("filterConditions", filterConditions)
    return filterConditions
  }
  // no operator 
  // => only one type and one filter (e.g. "not contains 'test'")
  else {
    console.log("operator no")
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
    console.log("FORLOOP")
    console.log(conditionObject)
    if (conditionObject.dateFrom) {
      if (conditionObject.dateTo) {
        // if theres a dateTo -> between 2 dates (dateFrom & dateTo)
        columnCondition.push(["greaterThanOrEqual", conditionObject.dateFrom.split(" ")[0], "AND",
          "lessThanOrEqual", conditionObject.dateTo.split(" ")[0]].join("+"))
      }
      else {
        console.log(conditionObject.dateFrom.split(" ")[0])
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
    console.log("FORLOOP")
    console.log(conditionObject)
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


function addRowParameters(urlParameters: string[], startRow: number, endRow: number): void {

  startRow = startRow == 0 ? startRow : startRow + 1

  let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string

  urlParameters.push(rowInfo)
}


