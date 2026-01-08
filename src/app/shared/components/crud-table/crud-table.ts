import {
  Component,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, Subscription } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { CrudTableConfig } from '../../../models/crud-table-config.model';
import { GenericCrudService } from '../../../services/generic-crud/generic-crud.service';
import { QueryDocumentSnapshot } from '@angular/fire/firestore';
import { DeleteConfirmationModal } from './delete-confirmation-modal';
import { ResizeColumnDirective } from '../../../directives/resize-column.directive';

@Component({
  selector: 'app-crud-table',
  standalone: true,
  imports: [CommonModule, FormsModule, DeleteConfirmationModal, ResizeColumnDirective],
  templateUrl: './crud-table.html',
})
export class CrudTable implements OnInit, AfterViewInit, OnDestroy {
  @Input({ required: true }) config!: CrudTableConfig;

  // Scrollbar elements
  @ViewChild('tableScroller', { static: false }) tableScroller!: ElementRef<HTMLDivElement>;
  @ViewChild('topScrollbar', { static: false }) topScrollbar!: ElementRef<HTMLDivElement>;
  @ViewChild('tableEl', { static: false }) tableEl!: ElementRef<HTMLTableElement>;

  tableScrollWidth = 0;
  private resizeObserver?: ResizeObserver;
  private syncing = false;

  // raw page data from server
  data: any[] = [];
  // data after client-side column search filtering
  filteredData: any[] = [];

  editingRow: any | null = null;
  editingRowOriginal: any | null = null;
  newRow: any | null = null;

  /* ===========================
   * CURSOR PAGINATION
   * =========================== */
  pageSize = 1000;
  pageCursors: (QueryDocumentSnapshot<any> | null)[] = [null];
  currentPageIndex = 0;
  hasNextPage = false;
  totalItems = 0;

  /* ===========================
   * SEARCH / FILTERS / SORT
   * =========================== */
  filters: Record<string, any> = {};
  columnSearches: Record<string, string> = {};
  dateFromValue: string | null = null;
  dateToValue: string | null = null;
  sortField?: string;
  sortDir: 'asc' | 'desc' = 'asc';

  /* ===========================
   * DISTINCT DROPDOWNS (page-limited)
   * =========================== */
  distinctOptions: Record<string, string[]> = {};
  private revealed: Record<string, boolean> = {};

  /* ===========================
   * DELETE CONFIRMATION
   * =========================== */
  showDeleteConfirmation = false;
  deleteTargetRow: any | null = null;

  /* ===========================
   * SEARCH DEBOUNCE
   * =========================== */
  private searchSubject = new Subject<void>();
  private searchSub?: Subscription;

  constructor(private crud: GenericCrudService) {
    // don't touch config here
  }

  ngOnInit() {
    if (this.config?.pageSize) {
      this.pageSize = this.config.pageSize;
    }

    // debounce client-side search to avoid UI thrash on typing
    this.searchSub = this.searchSubject.pipe(debounceTime(220)).subscribe(() => {
      this.applyClientFilters();
      // update width because filtered content may change cell widths
      setTimeout(() => this.updateScrollWidth());
    });

    this.load();
  }

  ngAfterViewInit() {
    // Observe layout changes of the table so top scrollbar width is always correct
    if (typeof ResizeObserver !== 'undefined' && this.tableEl) {
      this.resizeObserver = new ResizeObserver(() => {
        // table width changed (columns resized / content changed)
        this.updateScrollWidth();
      });

      // delay attach until tableEl exists
      setTimeout(() => {
        if (this.tableEl && this.resizeObserver) {
          try {
            this.resizeObserver.observe(this.tableEl.nativeElement);
          } catch (e) {
            // ignore if observe fails for any reason
          }
        }
      });
    }

    // initial calculation (small timeout to allow DOM render)
    setTimeout(() => this.updateScrollWidth());
  }

  ngOnDestroy() {
    this.searchSub?.unsubscribe();
    if (this.resizeObserver && this.tableEl) {
      try {
        this.resizeObserver.unobserve(this.tableEl.nativeElement);
      } catch {}
      this.resizeObserver.disconnect();
    }
  }

  /* ===========================
   * SCROLLBAR SYNC HELPERS
   * =========================== */
  syncScroll(sourceRef: HTMLElement | ElementRef, targetRef: HTMLElement | ElementRef) {
    // Accept either ElementRef or HTMLElement
    const sourceEl = (sourceRef as any).nativeElement ? (sourceRef as any).nativeElement : sourceRef;
    const targetEl = (targetRef as any).nativeElement ? (targetRef as any).nativeElement : targetRef;

    if (!sourceEl || !targetEl) return;
    if (this.syncing) return;

    this.syncing = true;
    targetEl.scrollLeft = sourceEl.scrollLeft;

    // release lock next frame
    requestAnimationFrame(() => {
      this.syncing = false;
    });
  }

  updateScrollWidth() {
    // measure the actual table width, not the container
    if (!this.tableEl || !this.tableEl.nativeElement) return;
    try {
      this.tableScrollWidth = Math.max(0, this.tableEl.nativeElement.scrollWidth || this.tableEl.nativeElement.offsetWidth || 0);
      // if top scrollbar exists, keep them aligned (in case scrollLeft is out of range)
      if (this.tableScroller && this.tableScroller.nativeElement && this.topScrollbar && this.topScrollbar.nativeElement) {
        // ensure topScrollbar scrollLeft is valid
        const maxScroll = this.tableScrollWidth - this.tableScroller.nativeElement.clientWidth;
        if (this.topScrollbar.nativeElement.scrollLeft > maxScroll) {
          this.topScrollbar.nativeElement.scrollLeft = Math.max(0, maxScroll);
        }
        if (this.tableScroller.nativeElement.scrollLeft > maxScroll) {
          this.tableScroller.nativeElement.scrollLeft = Math.max(0, maxScroll);
        }
      }
    } catch (e) {
      // ignore measurement errors on some browsers
    }
  }

  /* ===========================
   * LOAD DATA WITH PAGINATION (server)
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
      // server returned a page
      this.data = res.items || [];
      this.hasNextPage = !!res.lastDoc;

      // push cursor for next page only when we don't already have it
      if (res.lastDoc && this.pageCursors.length === this.currentPageIndex + 1) {
        this.pageCursors.push(res.lastDoc);
      }

      // build the page-limited distinct dropdown options
      this.buildDistinctOptions();

      // apply client-side column substring filters to the loaded page
      this.applyClientFilters();

      // table rendered shortly — update scroll width
      setTimeout(() => this.updateScrollWidth());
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
    const end = start + this.filteredData.length - 1;
    return this.filteredData.length > 0 ? `${start}-${end}` : '0';
  }

  resetPagination() {
    this.pageCursors = [null];
    this.currentPageIndex = 0;
  }

  /* ===========================
   * FILTERS (server) vs SEARCH (client)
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

    this.applyClientFilters();
    this.resetPagination();
    this.load();
  }

  onColumnSearchChange(field: string, value: string | null | undefined) {
    if (value && value.toString().trim() !== '') {
      this.columnSearches[field] = value.toString().toLowerCase();
    } else {
      delete this.columnSearches[field];
    }
    this.searchSubject.next();
  }

  getColumnSearchValue(field: string): string {
    return this.columnSearches[field] || '';
  }

  applyClientFilters() {
    const searches = Object.entries(this.columnSearches || {});

    if (searches.length === 0) {
      this.filteredData = [...this.data];
      return;
    }

    this.filteredData = this.data.filter(row =>
      searches.every(([field, search]) => {
        const cell = row?.[field];
        if (cell === null || cell === undefined) return false;
        return String(cell).toLowerCase().includes(search);
      })
    );
  }

  /* ===========================
   * DISTINCT DROPDOWN OPTIONS (page-limited)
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

    // distinct options change might affect width
    setTimeout(() => this.updateScrollWidth());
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
          typeof col.defaultValue === 'function' ? col.defaultValue() : col.defaultValue;
      }
    });
    setTimeout(() => this.updateScrollWidth());
  }

  saveNew() {
    if (!this.newRow) return;

    this.crud.create(this.config.resource, this.newRow).subscribe(() => {
      this.newRow = null;
      this.resetPagination();
      this.load();
      // update width after change
      setTimeout(() => this.updateScrollWidth());
    });
  }

  cancelNew() {
    this.newRow = null;
    setTimeout(() => this.updateScrollWidth());
  }

  /* ===========================
   * CRUD - EDIT
   * =========================== */
  startEdit(row: any) {
    this.editingRowOriginal = row;
    this.editingRow = { ...row };
    setTimeout(() => this.updateScrollWidth());
  }

  saveEdit(row: any) {
    if (!this.editingRow) return;

    this.crud.update(this.config.resource, row.id, this.editingRow).subscribe(() => {
      this.editingRow = null;
      this.editingRowOriginal = null;
      this.load();
      setTimeout(() => this.updateScrollWidth());
    });
  }

  cancelEdit() {
    this.editingRow = null;
    this.editingRowOriginal = null;
    setTimeout(() => this.updateScrollWidth());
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
      setTimeout(() => this.updateScrollWidth());
    });
  }

  cancelDelete() {
    this.showDeleteConfirmation = false;
    this.deleteTargetRow = null;
    setTimeout(() => this.updateScrollWidth());
  }

  /* ===========================
   * HIDDEN FIELDS (PASSWORDS, ETC)
   * =========================== */
  toggleReveal(row: any, field: string) {
    this.revealed[`${row.id}:${field}`] = !this.revealed[`${row.id}:${field}`];
    setTimeout(() => this.updateScrollWidth());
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
