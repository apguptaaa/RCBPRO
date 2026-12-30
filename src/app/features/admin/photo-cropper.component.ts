import { AfterViewInit, Component, ElementRef, input, output, signal, viewChild } from '@angular/core';

interface Box { x: number; y: number; w: number; h: number; }

/** Drag the box to move it, drag a corner to resize it, rotate with the buttons or slider. */
@Component({
  selector: 'app-photo-cropper',
  standalone: true,
  template: `
    <div class="fixed inset-0 z-[100] flex flex-col bg-neutral-950 p-3 text-white">
      <div class="flex items-center justify-between">
        <button type="button" (click)="cancelled.emit()" class="min-h-11 px-3 text-sm font-bold">Cancel</button>
        <button type="button" (click)="apply()" [disabled]="busy()" class="min-h-11 rounded-full bg-white px-5 text-sm font-bold text-black disabled:opacity-50">{{ busy() ? 'Saving…' : 'Use photo' }}</button>
      </div>

      <div class="grid min-h-0 flex-1 place-items-center overflow-hidden">
        <div class="relative inline-block max-w-full touch-none select-none overflow-hidden"
          (pointermove)="drag($event)" (pointerup)="mode = ''" (pointercancel)="mode = ''">
          <canvas #canvas class="block max-h-[65vh] max-w-full"></canvas>
          <div (pointerdown)="start($event, 'move')" class="absolute cursor-move border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,.6)]"
            [style.left.%]="box().x / size().w * 100" [style.top.%]="box().y / size().h * 100"
            [style.width.%]="box().w / size().w * 100" [style.height.%]="box().h / size().h * 100">
            <div class="pointer-events-none absolute inset-x-0 inset-y-1/3 border-y border-white/40"></div>
            <div class="pointer-events-none absolute inset-x-1/3 inset-y-0 border-x border-white/40"></div>
            @for (c of corners; track c) {
              <span (pointerdown)="start($event, c)" [class]="'absolute grid h-9 w-9 place-items-center ' + position[c]"><span class="h-4 w-4 rounded-full bg-white"></span></span>
            }
          </div>
        </div>
      </div>

      <label class="mx-auto w-full max-w-md text-xs font-bold">Straighten {{ tilt }}°
        <input type="range" min="-45" max="45" step="1" [value]="tilt" (input)="tilt = +$any($event.target).value; render()" class="w-full" />
      </label>
      <div class="flex justify-center gap-2 text-sm font-bold">
        <button type="button" (click)="turn(-90)" class="min-h-11 rounded-full border border-white/30 px-4">⟲ Rotate</button>
        <button type="button" (click)="turn(90)" class="min-h-11 rounded-full border border-white/30 px-4">⟳ Rotate</button>
        <button type="button" (click)="toggleFree()" [attr.aria-pressed]="free" class="min-h-11 rounded-full border border-white/30 px-4">{{ free ? 'Free size' : 'Fixed shape' }}</button>
      </div>
    </div>
  `
})
export class PhotoCropperComponent implements AfterViewInit {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  readonly image = input.required<HTMLImageElement>();
  /** Width divided by height. */
  readonly ratio = input(1);
  readonly maxWidth = input(1600);
  readonly busy = input(false);
  readonly cropped = output<File>();
  readonly cancelled = output<void>();

  readonly box = signal<Box>({ x: 0, y: 0, w: 1, h: 1 });
  readonly size = signal({ w: 1, h: 1 });
  readonly corners = ['nw', 'ne', 'sw', 'se'];
  readonly position: Record<string, string> = {
    nw: 'left-0 top-0 cursor-nwse-resize', ne: 'right-0 top-0 cursor-nesw-resize',
    sw: 'bottom-0 left-0 cursor-nesw-resize', se: 'bottom-0 right-0 cursor-nwse-resize'
  };
  mode = '';
  free = false;
  tilt = 0;
  private quarter = 0;
  private last = { x: 0, y: 0 };

  ngAfterViewInit(): void {
    this.render();
  }

  turn(degrees: number): void {
    this.quarter = (this.quarter + degrees) % 360;
    this.render();
  }

  toggleFree(): void {
    this.free = !this.free;
    if (!this.free) this.resetBox();
  }

  /** Draws the rotated photo, then fits the crop box on it again. */
  render(): void {
    const image = this.image();
    const angle = (this.quarter + this.tilt) * Math.PI / 180;
    const scale = Math.min(1, 2000 / Math.max(image.naturalWidth, image.naturalHeight));
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    const canvas = this.canvas().nativeElement;
    canvas.width = Math.round(Math.abs(w * Math.cos(angle)) + Math.abs(h * Math.sin(angle)));
    canvas.height = Math.round(Math.abs(w * Math.sin(angle)) + Math.abs(h * Math.cos(angle)));
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(angle);
    context.drawImage(image, -w / 2, -h / 2, w, h);
    this.size.set({ w: canvas.width, h: canvas.height });
    this.resetBox();
  }

  private resetBox(): void {
    const { w: W, h: H } = this.size();
    const w = Math.min(W, H * this.ratio());
    const h = w / this.ratio();
    this.box.set({ x: (W - w) / 2, y: (H - h) / 2, w, h });
  }

  start(event: PointerEvent, mode: string): void {
    event.stopPropagation();
    (event.target as HTMLElement).setPointerCapture(event.pointerId);
    this.mode = mode;
    this.last = { x: event.clientX, y: event.clientY };
  }

  drag(event: PointerEvent): void {
    if (!this.mode) return;
    const { w: W, h: H } = this.size();
    const scale = W / this.canvas().nativeElement.clientWidth;
    const dx = (event.clientX - this.last.x) * scale;
    const dy = (event.clientY - this.last.y) * scale;
    this.last = { x: event.clientX, y: event.clientY };
    const b = this.box();
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
    if (this.mode === 'move') {
      this.box.set({ ...b, x: clamp(b.x + dx, 0, W - b.w), y: clamp(b.y + dy, 0, H - b.h) });
      return;
    }
    const west = this.mode.includes('w');
    const north = this.mode.includes('n');
    // The corner opposite the dragged one stays where it is.
    const ax = west ? b.x + b.w : b.x;
    const ay = north ? b.y + b.h : b.y;
    const maxW = west ? ax : W - ax;
    const maxH = north ? ay : H - ay;
    const min = Math.min(W, H) * 0.1;
    let w = clamp(b.w + (west ? -dx : dx), min, maxW);
    let h = clamp(b.h + (north ? -dy : dy), min, maxH);
    if (!this.free) {
      w = Math.min(w, maxH * this.ratio());
      h = w / this.ratio();
    }
    this.box.set({ x: west ? ax - w : ax, y: north ? ay - h : ay, w, h });
  }

  apply(): void {
    const { x, y, w, h } = this.box();
    const out = document.createElement('canvas');
    out.width = Math.round(Math.min(w, this.maxWidth()));
    out.height = Math.round(out.width * h / w);
    out.getContext('2d')!.drawImage(this.canvas().nativeElement, x, y, w, h, 0, 0, out.width, out.height);
    out.toBlob(blob => {
      if (blob) this.cropped.emit(new File([blob], 'crop.jpg', { type: 'image/jpeg' }));
    }, 'image/jpeg', 0.9);
  }
}
