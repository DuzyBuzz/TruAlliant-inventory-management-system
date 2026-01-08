import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertComponent } from '../alert/alert.component';

@Component({
  selector: 'app-delete-confirmation-modal',
  standalone: true,
  imports: [CommonModule, AlertComponent],
  template: `
 <!-- Overlay -->
<div
  *ngIf="isOpen"
  class="
    fixed inset-0 z-50
    flex items-center justify-center
    bg-black/50 backdrop-blur-sm
  "
>
  <!-- Modal box -->
  <div
    class="
      bg-white rounded-xl shadow-2xl
      w-full max-w-md
      p-6
      transform transition-all
      scale-100
    "
  >
    <!-- Title -->
    <h3 class="text-lg font-bold text-slate-800 mb-2">
      Confirm Deletion
    </h3>

    <!-- Message -->
    <p class="text-sm text-slate-600 mb-6">
      Are you sure you want to delete
      <span class="font-semibold text-slate-800">
        "{{ itemLabel }}"
      </span
      >?
      This action cannot be undone.
    </p>

    <!-- Actions -->
    <div class="flex justify-end gap-3">
      <button
        (click)="cancelDelete.emit()"
        class="crud-btn-secondary"
      >
        Cancel
      </button>

      <button
        (click)="confirmDelete.emit()"
        class="crud-btn-delete text-white bg-red-500 p-2 rounded-lg"
      >
        Delete
      </button>
    </div>
  </div>
</div>

  `,
  styles: [`
    :host {
      display: contents;
    }
  `]
})
export class DeleteConfirmationModal {
  @Input() isOpen = false;
  @Input() itemLabel: string | null = null;
  
  @Output() confirmDelete = new EventEmitter<void>();
  @Output() cancelDelete = new EventEmitter<void>();

  confirm(): void {
    this.confirmDelete.emit();
  }

  cancel(): void {
    this.cancelDelete.emit();
  }
}
