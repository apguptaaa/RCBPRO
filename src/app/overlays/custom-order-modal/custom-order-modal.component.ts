import { Component, inject, signal } from '@angular/core';
import { StoreService } from '../../core/services/store.service';
import { ApiClientService } from '../../core/services/api-client.service';
import { LucideX } from '@lucide/angular';

interface Sticker { icon: string; x: number; y: number; }

@Component({
  selector: 'app-custom-order-modal',
  standalone: true,
  imports: [LucideX],
  templateUrl: './custom-order-modal.component.html'
})
export class CustomOrderModalComponent {
  readonly store = inject(StoreService);
  private readonly api = inject(ApiClientService);

  readonly flavours = [
    { name: 'Belgian chocolate', color: '#6b3f2a' },
    { name: 'Vanilla berry', color: '#f6e3b4' },
    { name: 'Red velvet', color: '#b3293c' },
    { name: 'Butterscotch', color: '#e3a23f' },
    { name: 'Fresh fruit', color: '#f7b7c8' }
  ];
  readonly creams = ['#ffffff', '#ff8fb8', '#8fd3ff', '#b79cff', '#9be08b', '#4a2617'];
  readonly toppings = ['🍓', '🍒', '🍫', '🍬', '⭐', '❤️', '🌸', '🦋', '🦄', '⚽', '🚗', '👑'];
  readonly steps = ['Cake', 'Decorate', 'Order'];
  readonly today = new Date().toLocaleDateString('en-CA');

  readonly step = signal(0);
  readonly flavour = signal(this.flavours[0]);
  readonly cream = signal('#ff8fb8');
  readonly layers = signal(2);
  readonly candles = signal(3);
  readonly message = signal('');
  readonly topping = signal('🍓');
  readonly stickers = signal<Sticker[]>([]);
  readonly sending = signal(false);

  /** Tiers from bottom to top. */
  tiers() {
    return Array.from({ length: this.layers() }, (_, i) => {
      const width = 220 - i * 50;
      return { x: 150 - width / 2, y: 210 - (i + 1) * 50, width };
    });
  }

  topY(): number {
    return 210 - this.layers() * 50;
  }

  candleX(): number[] {
    return Array.from({ length: this.candles() }, (_, i) => 150 + (i - (this.candles() - 1) / 2) * 16);
  }

  /** Puts the chosen sticker where the cake was tapped. */
  place(event: MouseEvent): void {
    const svg = event.currentTarget as SVGSVGElement;
    const matrix = svg.getScreenCTM();
    if (!matrix || this.stickers().length >= 40) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    this.stickers.update(list => [...list, { icon: this.topping(), x: point.x, y: point.y }]);
  }

  /** For keyboard users and anyone who finds tapping the cake hard. */
  addOnTop(): void {
    const n = this.stickers().length;
    this.stickers.update(list => [...list, { icon: this.topping(), x: 110 + (n % 5) * 20, y: this.topY() + 12 }]);
  }

  undo(): void {
    this.stickers.update(list => list.slice(0, -1));
  }

  close(): void {
    this.store.customOpen.set(false);
  }

  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement;
    // Pressing Enter on an earlier step must not send the order.
    if (this.step() < 2 || this.sending()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const counts = new Map<string, number>();
    for (const sticker of this.stickers()) counts.set(sticker.icon, (counts.get(sticker.icon) ?? 0) + 1);
    const design = [
      `Layers: ${this.layers()}`,
      `Cream colour: ${this.cream()}`,
      `Candles: ${this.candles()}`,
      `Toppings: ${[...counts].map(([icon, count]) => `${icon} x${count}`).join(', ') || 'none'}`,
      `Message: ${this.message() || 'none'}`,
      `Note: ${data['note'] || 'none'}`
    ].join('\n');
    delete data['note'];

    this.sending.set(true);
    try {
      await this.api.post('/custom-orders', { ...data, flavour: this.flavour().name, design_idea: design });
      form.reset();
      this.stickers.set([]);
      this.message.set('');
      this.step.set(0);
      this.close();
      this.store.toast.set('Your custom cake request has been received');
    } catch (error) {
      this.store.toast.set(error instanceof Error ? error.message : 'Your request could not be submitted.');
    } finally {
      this.sending.set(false);
    }
  }
}
