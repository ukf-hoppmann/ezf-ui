import {
  IGetRowsParams,
  FilterModel,
  SortModelItem
} from 'ag-grid-community';

export function createUrlWithSearchParameters(tablename: string, params: IGetRowsParams, filterOnly: boolean): string {

  // let a = new URLSearchParams({"bananero": "loco", "startrow": "1", "endrow": "2"}).toString()
  // console.log("URLLRLRL")
  // console.log(a)

  // console.log("json_url");
  // console.log(JSON.stringify(json));
  // console.log(encodeURI(JSON.stringify(json)));

  let filterModel = params.filterModel
  let sortModel = filterOnly ? [] : params.sortModel
  let startRow = params.startRow
  let endRow = params.endRow

  // build base url string
  let urlParameterQuery: string = "?query="
  let urlParameters: string[] = []
  urlParameters.push("table=".concat(tablename)) // table name is mandatory !!(added from GKO)

  // add all required parameters to urlParameters array
  addSortParameters(urlParameters, sortModel)
  addFilterParameters(urlParameters, filterModel)
  !filterOnly && addRowParameters(urlParameters, startRow, endRow)

  // encode url string
  // TODO: remove not encoded url
  console.log(urlParameters.join("&"));
  
  let urlencoding = encodeURIComponent(urlParameters.join("&"));  // important for running correctly !!(added from GKO)
  let urlNoEncoding = urlParameters.join("&")

  let UrlParameterQueryNotEncoded = urlParameterQuery.concat(urlNoEncoding)
  let UrlParameterQuery = urlParameterQuery.concat(urlencoding)

  // console.log("URL >>>>>>>>>>>");
  // console.log(UrlParameterQueryNotEncoded);
  // console.log("<<<<<<<<<<<<<<<<");

  return UrlParameterQuery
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

  let searchParameter = columnName.concat("=")
  // operator exists 
  // => more than one filter on this column (e.g. "contains 'test' OR blank")
  if (columnFilter.operator) {
    let conditions: any[] = columnFilter.conditions
    let condition = conditions.flatMap(con => con.filter ? [con.type, con.filter].join("+") : [con.type])
    let operator: string = columnFilter.operator

    return searchParameter.concat(condition.join("+" + operator + "+"))
  }
  // no operator -> only one type and one filter (e.g. "not contains 'test'")
  else {
    let type: string = columnFilter.type
    let filter: string = columnFilter.filter

    return filter ? searchParameter.concat(type).concat("+").concat(filter) : searchParameter.concat(type)
  }
}

function addRowParameters(urlParameters: string[], startRow: number, endRow: number): void {

  startRow = startRow == 0 ? startRow : startRow + 1

  let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string

  urlParameters.push(rowInfo)
}

