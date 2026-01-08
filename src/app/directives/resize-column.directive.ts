import {
  Directive,
  ElementRef,
  Renderer2,
  HostListener,
} from '@angular/core';

@Directive({
  selector: '[appResizeColumn]',
  standalone: true,
})
export class ResizeColumnDirective {
  private startX = 0;
  private startWidth = 0;
  private resizer!: HTMLElement;

  constructor(private el: ElementRef, private renderer: Renderer2) {
    this.createResizer();
  }

  private createResizer() {
    this.resizer = this.renderer.createElement('span');

    this.renderer.addClass(this.resizer, 'absolute');
    this.renderer.addClass(this.resizer, 'top-0');
    this.renderer.addClass(this.resizer, 'right-0');
    this.renderer.addClass(this.resizer, 'h-full');
    this.renderer.addClass(this.resizer, 'w-1');
    this.renderer.addClass(this.resizer, 'cursor-col-resize');
    this.renderer.addClass(this.resizer, 'hover:bg-blue-500/40');

    this.renderer.appendChild(this.el.nativeElement, this.resizer);
  }

  @HostListener('mousedown', ['$event'])
  onMouseDown(event: MouseEvent) {
    if (event.target !== this.resizer) return;

    event.preventDefault();

    this.startX = event.pageX;
    this.startWidth = this.el.nativeElement.offsetWidth;

    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mouseup', this.onMouseUp);
  }

  onMouseMove = (event: MouseEvent) => {
    const newWidth = this.startWidth + (event.pageX - this.startX);
    if (newWidth > 80) {
      this.el.nativeElement.style.width = `${newWidth}px`;
    }
  };

  onMouseUp = () => {
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mouseup', this.onMouseUp);
  };
}
