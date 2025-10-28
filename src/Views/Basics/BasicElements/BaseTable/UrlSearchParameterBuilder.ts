import { FilterModel, IGetRowsParams, SortModelItem } from "ag-grid-community"

interface UrlSearchParameterBuilderProps {
  rowParams: IGetRowsParams
  filterOnly: boolean
  searchPrefix: string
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



function addRowParameters(urlParameters: string[], startRow: number, endRow: number): void {

  startRow = startRow == 0 ? startRow : startRow + 1

  let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string

  urlParameters.push(rowInfo)
}


