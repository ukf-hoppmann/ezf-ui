import {
  IGetRowsParams,
  FilterModel
} from 'ag-grid-community';


export function createUrlWithParas(tablename: string, params: IGetRowsParams) {

    let filterModel = params.filterModel
    let sortModel = params.sortModel
    let startRow = params.startRow
    let endRow = params.endRow

    // build url string
    let urlParameterQuery: string = "?query="
    let urlParameters: string[] = []

    urlParameters.push("table=".concat(tablename)) // table name is mandatory !!(added from GKO)
  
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

    // filtercols
    if (filterCols.length > 0){
      urlParameters.push("filtercols=[".concat(filterCols.join(",")).concat("]"))
    }  

    urlParameters = urlParameters.concat(filterParameters)
    

    let rowInfo = "startrow=" + startRow as string + "&" + "endrow=" + endRow as string
    urlParameters.push(rowInfo)

    let urlencoding = encodeURIComponent(urlParameters.join("&"));  // important for running correctly !!(added from GKO)
  
    urlParameterQuery = urlParameterQuery.concat(urlencoding)

    console.log("urlParameterQuery");
    console.log(urlParameterQuery);
    
    console.log("-----------------");

    console.log("encoded urlParameterQuery");
    console.log(encodeURI(urlParameterQuery));
    
    return urlParameterQuery
  }