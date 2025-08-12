import {
  IGetRowsParams,
  FilterModel,
  SortModelItem
} from 'ag-grid-community';


export function createUrlWithParas(tablename: string, params: IGetRowsParams, rowInfoBool: boolean): string {

  let filterModel = params.filterModel
  let sortModel = params.sortModel
  let startRow = params.startRow
  let endRow = params.endRow

  // build base url string
  let urlParameterQuery: string = "?query="
  let urlParameters: string[] = []
  urlParameters.push("table=".concat(tablename)) // table name is mandatory !!(added from GKO)

  // add all required parameters to urlParameters array
  addSortParameters(urlParameters, sortModel)
  addFilterParameters(urlParameters, filterModel)
  rowInfoBool && addRowParameters(urlParameters, startRow, endRow)

  // encode url string
  // TODO: remove not encoded url
  let urlencoding = encodeURIComponent(urlParameters.join("&"));  // important for running correctly !!(added from GKO)
  let urlNoEncoding = urlParameters.join("&")

  let UrlParameterQueryNotEncoded = urlParameterQuery.concat(urlNoEncoding)
  let UrlParameterQuery = urlParameterQuery.concat(urlencoding)

  console.log("URLS >>>>>>>>>>>");

  console.log("UrlParameterQueryNotEncoded");
  console.log(UrlParameterQueryNotEncoded);

  console.log("-------------------------------");

  console.log("UrlParameterQuery");
  console.log(UrlParameterQuery);

  console.log("<<<<<<<<<<<<<<<<");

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
    let parameterString = columnName.concat("=")
    filterCols.push(columnName)

    // operator exists => more than one filter
    if (columnFilters[columnName].operator) {

      // compose a string from the column's filter 
      // example: contains+test+AND+contains+west
      let conditions: any[] = columnFilters[columnName].conditions
      let condition = conditions.flatMap(con => con.filter ? [con.type, con.filter].join("+") : [con.type])
      let operator: string = columnFilters[columnName].operator

      filterParameters.push(parameterString.concat(condition.join("+" + operator + "+")))
    }
    // no operator -> only one type and possibly one filter
    else {
      let type: string = columnFilters[columnName].type
      let filter: string = columnFilters[columnName].filter
      filterParameters.push(filter ? parameterString.concat(type).concat("+").concat(filter) : parameterString.concat(type))
    }

  }

  // parameter filtercols indicates which columns have active filters
  if (filterCols.length > 0) {
    urlParameters.push("filtercols=[".concat(filterCols.join(",")).concat("]"))
  }

  urlParameters.push(...filterParameters)
}

function addRowParameters(urlParameters: string[], startRow: number, endRow: number): void {

  startRow = startRow == 0 ? startRow : startRow + 1

  let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string

  urlParameters.push(rowInfo)
}

