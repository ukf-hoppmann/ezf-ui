import { FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"
import { TableFilterQuery, Filtering, Column, Startrow, Endrow, Sorting } from "../../../../Redux/Entities/FilterInterface"


interface UrlSearchParameterBuilderProps {
  rowParams: IGetRowsParams
  filterOnly: boolean
  searchPrefix: string
}

export function createFilterJSON(params: UrlSearchParameterBuilderProps) {

  const { rowParams, filterOnly, searchPrefix } = params

  let filterModel = rowParams.filterModel
  let sortModel = filterOnly ? [] : rowParams.sortModel
  let startRow: Startrow = {
    minimum: rowParams.startRow
  }
  let endRow: Endrow = {
    maximum: rowParams.endRow
  }

  console.log("filterModel", filterModel);

  let filtering: Filtering = createFilterColumns(searchPrefix, filterModel)
  console.log("filteringObject", filtering)

  let sorting = createSorting(sortModel)
  console.log("sorting", sorting)

  let tableFilterQuery: TableFilterQuery = {
    sorting: sorting,
    filtering: filtering,
    endrow: endRow,
    startrow: startRow
  }

  console.log(tableFilterQuery);

  let tableFilterQueryString = JSON.stringify(tableFilterQuery)
  console.log("tableFilterQuery", tableFilterQueryString);

  let tableFilterQueryStringEncoded = encodeURI(JSON.stringify(tableFilterQuery))
  console.log("tableFilterQueryEncoded", tableFilterQueryStringEncoded);


  return tableFilterQueryStringEncoded

}

function createFilterColumns(tableName: string, filterModel: any): Filtering {


  // filterModel -> urlParameters
  let filtering: Filtering | undefined = undefined
  let filteringColumns: Column[] = []
  let conjunctions: string[] = []

  let columnFilters = filterModel
  let columnName: keyof FilterModel;
  let filterParameters: string[] = []
  var filterCols: string[] = []


  for (columnName in columnFilters) {
    // console.log("NEW COLUMN ---->")
    // console.log("NAME:")
    // console.log(columnName)
    // console.log("VALUE:")
    // console.log(columnFilters[columnName])
    let column: Column
    console.log("tableName", tableName)
    if (tableName == "patients") {
      column = {
        type: "name",
        table: columnName.split(".")[0],
        pivot: columnName.split(".")[1],
        expression: filterObjectToSearchParameter(columnName, columnFilters[columnName])
      }
    }
    else {
      column = {
        type: "id",
        table: mapFilterType(columnFilters[columnName].filterType),
        pivot: columnName,
        expression: filterObjectToSearchParameter(columnName, columnFilters[columnName])
      }
    }

    filteringColumns.push(column)

    filterCols.push(columnName)
    filterParameters.push(filterObjectToSearchParameter(columnName, columnFilters[columnName]))
  }
  conjunctions = Array(filteringColumns.length > 0 ? filteringColumns.length - 1 : 0).fill("AND")

  filtering = {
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
    var sortColumn0 = sortModel[0].colId
    var sortType0 = sortModel[0].sort

    if (sortColumn0) {
      sorting = {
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
  else if (filterType == "date") {
    return "date"
  }
  else {
    return "str"
  }


}


function addRowParameters(urlParameters: string[], startRow: number, endRow: number): void {

  startRow = startRow == 0 ? startRow : startRow + 1

  let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string

  urlParameters.push(rowInfo)
}


