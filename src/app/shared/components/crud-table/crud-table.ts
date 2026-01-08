import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CrudTableConfig } from '../../../models/crud-table-config.model';
import { GenericCrudService } from '../../../services/generic-crud/generic-crud.service';
import { QueryDocumentSnapshot } from '@angular/fire/firestore';
import { DeleteConfirmationModal } from './delete-confirmation-modal';

@Component({
  selector: 'app-crud-table',
  standalone: true,
  imports: [CommonModule, FormsModule, DeleteConfirmationModal],
  templateUrl: './crud-table.html',
  styleUrls: ['./crud-table.scss']
})
export class CrudTable implements OnInit {

  @Input({ required: true }) config!: CrudTableConfig;

  data: any[] = [];
  filteredData: any[] = [];

  editingRow: any | null = null;
  editingRowOriginal: any | null = null;
  newRow: any | null = null;

  /* ===========================
   * CURSOR PAGINATION
   * =========================== */
  pageSize = 10;
  pageCursors: (QueryDocumentSnapshot<any> | null)[] = [null];
  currentPageIndex = 0;
  hasNextPage = false;
  totalItems = 0;

  /* ===========================
   * SEARCH / FILTERS / SORT
   * =========================== */
  filters: Record<string, any> = {};
  columnSearches: Record<string, string> = {};
  dateFromValue: Date | null = null;
  dateToValue: Date | null = null;
  sortField?: string;
  sortDir: 'asc' | 'desc' = 'asc';

  /* ===========================
   * DISTINCT DROPDOWNS
   * =========================== */
  distinctOptions: Record<string, string[]> = {};
  private revealed: Record<string, boolean> = {};

  /* ===========================
   * DELETE CONFIRMATION
   * =========================== */
  showDeleteConfirmation = false;
  deleteTargetRow: any | null = null;

  constructor(private crud: GenericCrudService) {
    this.pageSize = this.config?.pageSize || 10;
  }

  ngOnInit() {
    if (this.config?.pageSize) {
      this.pageSize = this.config.pageSize;
    }
    this.load();
  }

  /* ===========================
   * LOAD DATA WITH PAGINATION
   * =========================== */
  load() {
    const cursor = this.pageCursors[this.currentPageIndex];

    this.crud.fetchWithCursor(this.config.resource, {
      pageSize: this.pageSize,
      sortField: this.sortField,
      sortDir: this.sortDir,
      filters: this.filters,
      dateFromField: this.config.dateFromField,
      dateFromValue: this.dateFromValue || undefined,
      dateToField: this.config.dateToField,
      dateToValue: this.dateToValue || undefined,
      cursor,
    }).subscribe(res => {
      this.data = res.items;
      this.filteredData = this.data;
      this.hasNextPage = !!res.lastDoc;

      if (res.lastDoc && this.pageCursors.length === this.currentPageIndex + 1) {
        this.pageCursors.push(res.lastDoc);
      }

      this.buildDistinctOptions();
    });
  }

  /* ===========================
   * PAGINATION CONTROLS
   * =========================== */
  nextPage() {
    if (!this.hasNextPage) return;
    this.currentPageIndex++;
    this.load();
  }

  prevPage() {
    if (this.currentPageIndex === 0) return;
    this.currentPageIndex--;
    this.load();
  }

  get pageNumber() {
    return this.currentPageIndex + 1;
  }

  get itemsRange() {
    const start = this.currentPageIndex * this.pageSize + 1;
    const end = start + this.data.length - 1;
    return this.data.length > 0 ? `${start}-${end}` : '0';
  }

  resetPagination() {
    this.pageCursors = [null];
    this.currentPageIndex = 0;
  }

  /* ===========================
   * FILTER & SEARCH
   * =========================== */
  applyFilters() {
    this.resetPagination();
    this.load();
  }

  clearFilters() {
    this.filters = {};
    this.columnSearches = {};
    this.dateFromValue = null;
    this.dateToValue = null;
    this.applyFilters();
  }

  onColumnSearchChange(field: string, value: string) {
    if (value && value.trim() !== '') {
      this.columnSearches[field] = value;
      this.filters[field] = value;
    } else {
      delete this.columnSearches[field];
      delete this.filters[field];
    }
    this.applyFilters();
  }

  getColumnSearchValue(field: string): string {
    return this.columnSearches[field] || '';
  }

  /* ===========================
   * DISTINCT DROPDOWN OPTIONS
   * =========================== */
  buildDistinctOptions() {
    this.distinctOptions = {};

    this.config.columns.forEach(col => {
      if (col.type === 'select' && col.distinct) {
        const values = this.data
          .map(r => r[col.field])
          .filter(v => v !== null && v !== undefined && String(v).trim() !== '');

        this.distinctOptions[col.field] = Array.from(new Set(values.map(v => String(v))));
      }
    });
  }

  getDistinctOptionsForColumn(field: string): string[] {
    return this.distinctOptions[field] || [];
  }

  filterDistinctOptions(field: string, input: string): string[] {
    const options = this.getDistinctOptionsForColumn(field);
    if (!input) return options;
    return options.filter(opt => opt.toLowerCase().includes(input.toLowerCase()));
  }

  /* ===========================
   * SORT
   * =========================== */
  toggleSort(field: string) {
    if (this.sortField === field) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDir = 'asc';
    }
    this.resetPagination();
    this.load();
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return '⇅';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

  /* ===========================
   * CRUD - CREATE
   * =========================== */
  addNew() {
    this.newRow = {};
    this.config.columns.forEach(col => {
      if (col.defaultValue !== undefined) {
        this.newRow![col.field] =
          typeof col.defaultValue === 'function'
            ? col.defaultValue()
            : col.defaultValue;
      }
    });
  }

  saveNew() {
    if (!this.newRow) return;

    this.crud.create(this.config.resource, this.newRow).subscribe(() => {
      this.newRow = null;
      this.resetPagination();
      this.load();
    });
  }

  cancelNew() {
    this.newRow = null;
  }

  /* ===========================
   * CRUD - EDIT
   * =========================== */
  startEdit(row: any) {
    this.editingRowOriginal = row;
    this.editingRow = { ...row };
  }

  saveEdit(row: any) {
    if (!this.editingRow) return;

    this.crud.update(this.config.resource, row.id, this.editingRow)
      .subscribe(() => {
        this.editingRow = null;
        this.editingRowOriginal = null;
        this.load();
      });
  }

  cancelEdit() {
    this.editingRow = null;
    this.editingRowOriginal = null;
  }

  /* ===========================
   * CRUD - DELETE WITH CONFIRMATION
   * =========================== */
  openDeleteConfirmation(row: any) {
    this.deleteTargetRow = row;
    this.showDeleteConfirmation = true;
  }

  confirmDelete() {
    if (!this.deleteTargetRow) return;

    const row = this.deleteTargetRow;
    this.showDeleteConfirmation = false;
    this.deleteTargetRow = null;

    this.crud.delete(this.config.resource, row.id).subscribe(() => {
      this.resetPagination();
      this.load();
    });
  }

  cancelDelete() {
    this.showDeleteConfirmation = false;
    this.deleteTargetRow = null;
  }

  getDeleteItemLabel(): string {
    if (!this.deleteTargetRow) return '';
    
    // Find the best field to display (name, title, email, etc.)
    const displayFields = ['name', 'title', 'email', 'label', 'description'];
    for (const field of displayFields) {
      if (this.deleteTargetRow[field]) {
        return String(this.deleteTargetRow[field]).substring(0, 50);
      }
    }
    
    return `Record ID: ${this.deleteTargetRow.id?.substring(0, 8)}...`;
  }

  /* ===========================
   * HIDDEN FIELDS (PASSWORDS, ETC)
   * =========================== */
  toggleReveal(row: any, field: string) {
    this.revealed[`${row.id}:${field}`] = !this.revealed[`${row.id}:${field}`];
  }

  isRevealed(row: any, field: string): boolean {
    return !!this.revealed[`${row.id}:${field}`];
  }

  /* ===========================
   * HELPERS
   * =========================== */
  isEditing(row: any): boolean {
    return this.editingRowOriginal === row;
  }

  shouldShowNewRow(): boolean {
    return this.newRow !== null;
  }
}

