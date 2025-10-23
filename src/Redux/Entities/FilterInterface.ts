// This interface is based on Georg Kohnkes json structure
// for table filters & sorting

export interface Root {
  tablefilterquery: TableFilterQuery
}

// export interface Tablefilterquery {
//   type: string
//   properties: Properties
//   required: any[]
// }

// export interface Properties {
//   sorting: Sorting | null
//   filtering: Filtering
//   startrow: Startrow
//   endrow: Endrow
// }

export interface TableFilterQuery {
  sorting: Sorting | null
  filtering: Filtering
  startrow: Startrow
  endrow: Endrow
}


export interface Sorting {
//   type: string
//   description: string
  sortaction: string
  column: string
  order: string
}

export interface Filtering {
//   type: string
//   description: string
  conjunctions: string[]
  columns: Column[]
}

export interface Column {
  type: string
  table: string
  pivot: string
  expression: string
}

export interface Startrow {
//   type: string
//   description: string
  minimum: number
}

export interface Endrow {
//   type: string
//   description: string
  maximum: number
}
