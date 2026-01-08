import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-delete-confirmation-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div *ngIf="isOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <!-- Backdrop: blur + darken -->
      <div
        class="absolute inset-0 bg-black/40 backdrop-blur-sm"
        (click)="cancelDelete.emit()"
      ></div>

      <!-- Modal box -->
      <div class="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-semibold text-slate-900">Confirm Deletion</h3>

        <p class="mt-3 text-sm text-slate-600">
          Are you sure you want to delete
          This action cannot be undone.
        </p>

        <div class="mt-6 flex justify-end gap-3">
          <button
            type="button"
            (click)="cancelDelete.emit()"
            class="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-1 focus:ring-slate-300"
          >
            Cancel
          </button>

          <button
            type="button"
            (click)="confirmDelete.emit()"
            class="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host { display: contents; }
    `
  ]
})
export class DeleteConfirmationModal {
  @Input() isOpen = false;
  @Input() itemLabel: string | null = null;

  @Output() confirmDelete = new EventEmitter<void>();
  @Output() cancelDelete = new EventEmitter<void>();
}
