/**
 * Supported field types for the generic CRUD table
 */
export type CrudFieldType =
  | 'text'
  | 'number'
  | 'date'
  | 'select'
  | 'hidden';

/**
 * Column definition for CRUD table
 */
export interface CrudColumn {
  /** Firestore / API field name */
  field: string;

  /** Table header label */
  label: string;

  /** Field rendering type */
  type: CrudFieldType;

  /** Enables filter input */
  searchable?: boolean;

  /** Enables column sorting */
  sortable?: boolean;

  /** Enables inline editing */
  editable?: boolean;

  /**
   * 🔥 Flexible editable dropdown
   * - ONLY for type: 'select'
   * - Autocomplete suggestions are DISTINCT values
   *   from the same column (page-limited)
   * - User can type new values
   */
  distinct?: boolean;

  /** Default value for new row */
  defaultValue?: any;

  /** 🔥 NUMBER OPTIONS */
  decimal?: boolean;        // allow decimals
  min?: number;
  max?: number;
  step?: number;            // e.g. 0.01

  /**
   * 🔐 Hidden / secret field options
   * (e.g. password, API key)
   */
  mask?: string;
  toggleable?: boolean;
}

/**
 * Configuration object passed to <app-crud-table>
 */
export interface CrudTableConfig {
  /** Table title */
  title: string;

  /** Firestore collection name */
  resource: string;

  /** Allow creating new rows */
  allowCreate?: boolean;

  /** Allow editing rows */
  allowEdit?: boolean;

  /** Allow deleting rows */
  allowDelete?: boolean;

  /** Column definitions */
  columns: CrudColumn[];

  /** Page size for pagination (default: 10) */
  pageSize?: number;

  /** Enable date range filtering */
  enableDateFilter?: boolean;

  /** Field name for date range filtering (from) */
  dateFromField?: string;

  /** Field name for date range filtering (to) */
  dateToField?: string;
}
