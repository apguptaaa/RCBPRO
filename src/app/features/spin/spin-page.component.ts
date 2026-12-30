import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GOOGLE_BUSINESS_PROFILE } from '../../core/data/google-business-profile.data';
import { PublicGift, SpinResult } from '../../core/data/gift.models';
import { GiftDataService } from '../../core/services/gift-data.service';

const SLICE_COLORS = ['#7b4a2d', '#e8c9a0', '#a8643a', '#f4e3c8', '#5a3320', '#d9a56c'];
const FULL_TURNS = 6;
const SPIN_MS = 4500;

@Component({
  selector: 'app-spin-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <main class="mx-auto max-w-md px-4 py-8 text-center">
      <h1 class="font-display text-3xl font-bold text-espresso">Spin &amp; win a treat</h1>
      <p class="mt-2 text-sm text-cocoa/70">Every spin wins a gift from Royal Cake Bakery.</p>

      @if (loadError()) {
        <p class="mt-6 rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-800" role="alert">{{ loadError() }}</p>
      } @else if (gifts().length) {
        <div class="relative mx-auto mt-8 h-72 w-72 sm:h-80 sm:w-80">
          <div class="absolute left-1/2 top-[-10px] z-20 h-0 w-0 -translate-x-1/2 border-x-[12px] border-t-[22px] border-x-transparent border-t-espresso" aria-hidden="true"></div>
          <div class="relative h-full w-full overflow-hidden rounded-full border-4 border-espresso shadow-soft"
            [style.background]="wheelBackground()"
            [style.transform]="'rotate(' + rotation() + 'deg)'"
            [style.transition]="spinning() ? 'transform ' + spinMs + 'ms cubic-bezier(.12,.7,.1,1)' : 'none'">
            @for (gift of gifts(); track gift.id; let i = $index) {
              <div class="absolute inset-0" [style.transform]="'rotate(' + centerAngle(i) + 'deg)'">
                <span class="absolute left-1/2 top-5 w-20 -translate-x-1/2 truncate text-xs font-bold text-white drop-shadow sm:w-24"
                  [style.color]="labelColor(i)">{{ gift.label }}</span>
              </div>
            }
          </div>
        </div>

        @if (!result()) {
          <div class="mt-8 space-y-3">
            <label class="block text-left text-sm font-bold text-cocoa">Your mobile number
              <input [(ngModel)]="phone" name="phone" inputmode="numeric" maxlength="10" placeholder="10-digit number"
                class="mt-1 w-full rounded-xl border border-cocoa/20 bg-white px-4 py-3" style="font-size: 16px" [disabled]="spinning()" />
            </label>
            @if (error()) { <p class="text-left text-sm text-red-700" role="alert">{{ error() }}</p> }
            <button type="button" (click)="spin()" [disabled]="spinning()"
              class="min-h-12 w-full rounded-xl bg-cocoa px-6 text-sm font-bold text-cream disabled:opacity-50">
              {{ spinning() ? 'Spinning…' : 'Spin the wheel' }}
            </button>
          </div>
        }

        @if (result(); as won) {
          <section class="mt-8 rounded-2xl border border-cocoa/10 bg-white p-5 shadow-soft" aria-live="polite">
            <p class="text-xs font-bold uppercase tracking-[.2em] text-caramel">{{ won.alreadyClaimed ? 'Your gift' : 'You won' }}</p>
            @if (won.product) {
              <img [src]="won.product.image" [alt]="won.product.name" class="mx-auto mt-3 h-28 w-28 rounded-xl bg-sand object-cover" />
              <h2 class="mt-3 font-display text-2xl font-bold text-espresso">{{ won.product.name }}</h2>
            }
            <p class="mt-1 text-sm text-cocoa/70">{{ won.label }}</p>
            <p class="mt-3 text-xs text-cocoa/60">Show this screen at the counter to collect your gift.</p>
            <a [href]="reviewsUrl" target="_blank" rel="noopener"
              class="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-cocoa px-6 text-sm font-bold text-cream">
              Rate us on Google
            </a>
          </section>
        }
      } @else if (!loading()) {
        <p class="mt-6 text-sm text-cocoa/70">The wheel isn't ready yet. Please check back soon.</p>
      }
    </main>
  `
})
export class SpinPageComponent implements OnInit {
  private readonly giftData = inject(GiftDataService);

  readonly spinMs = SPIN_MS;
  readonly reviewsUrl = GOOGLE_BUSINESS_PROFILE.reviewsUrl;
  readonly gifts = signal<PublicGift[]>([]);
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly spinning = signal(false);
  readonly rotation = signal(0);
  readonly result = signal<SpinResult | null>(null);
  readonly error = signal('');
  phone = '';

  readonly wheelBackground = computed(() => {
    const count = this.gifts().length;
    if (!count) return '';
    const step = 360 / count;
    const stops = this.gifts().map((_, i) => `${SLICE_COLORS[i % SLICE_COLORS.length]} ${i * step}deg ${(i + 1) * step}deg`);
    return `conic-gradient(from 0deg, ${stops.join(', ')})`;
  });

  async ngOnInit(): Promise<void> {
    try {
      this.gifts.set(await this.giftData.getPublicGifts());
    } catch (error) {
      this.loadError.set(error instanceof Error ? error.message : 'Could not load the wheel.');
    } finally {
      this.loading.set(false);
    }
  }

  centerAngle(index: number): number {
    return (index + 0.5) * (360 / this.gifts().length);
  }

  labelColor(index: number): string {
    return index % 2 === 0 ? '#ffffff' : '#3b2314';
  }

  async spin(): Promise<void> {
    this.error.set('');
    if (!/^\d{10}$/.test(this.phone.trim())) {
      this.error.set('Enter a valid 10-digit mobile number.');
      return;
    }
    this.spinning.set(true);
    try {
      // The server decides the gift; the wheel just animates to it.
      const won = await this.giftData.spin(this.phone.trim());
      const index = this.gifts().findIndex(gift => gift.id === won.id);
      if (index >= 0) {
        const current = this.rotation();
        const base = Math.ceil(current / 360) * 360;
        this.rotation.set(base + FULL_TURNS * 360 + (360 - this.centerAngle(index)));
        await new Promise(resolve => setTimeout(resolve, SPIN_MS + 200));
      }
      this.result.set(won);
    } catch (error) {
      this.error.set(error instanceof Error ? error.message : 'Could not spin. Please try again.');
    } finally {
      this.spinning.set(false);
    }
  }
}
