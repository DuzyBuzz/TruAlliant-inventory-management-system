export type CrudFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'select'
  | 'hidden';

export interface CrudColumn {
  field: string;
  label: string;
  type: CrudFieldType;

  searchable?: boolean;
  sortable?: boolean;
  editable?: boolean;

  /**
   * 🔥 FLEXIBLE SELECT
   * If true:
   * - shows autocomplete dropdown
   * - suggestions are DISTINCT values from the same column
   * - user can type new values
   */
  distinct?: boolean;

  defaultValue?: any;

  // hidden / secret
  mask?: string;
  toggleable?: boolean;
}

export interface CrudTableConfig {
  title: string;
  resource: string;

  allowCreate?: boolean;
  allowEdit?: boolean;
  allowDelete?: boolean;

  columns: CrudColumn[];
}
