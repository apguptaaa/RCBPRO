import { CurrencyPipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuItem } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';
import { GOOGLE_BUSINESS_PROFILE } from '../../core/data/google-business-profile.data';
import { ReviewsComponent } from '../reviews/reviews.component';

const RECENT_KEY = 'rcb_recently_viewed';

/** Everything below a cake's details: more cakes, reviews and shop information. */
@Component({
  selector: 'app-detail-extras',
  standalone: true,
  imports: [CurrencyPipe, NgTemplateOutlet, RouterLink, ReviewsComponent],
  template: `
    <ng-template #card let-item>
      <a [routerLink]="['/menu', item.catalogueId]" (click)="scrollUp()"
        class="block min-w-0 overflow-hidden rounded-2xl border border-cocoa/10 bg-cream shadow-sm transition hover:-translate-y-1 hover:shadow-card">
        <img [src]="item.imageUrl" [alt]="item.name" loading="lazy" class="aspect-square w-full object-cover" />
        <span class="block p-2.5">
          <span class="line-clamp-2 min-h-8 text-xs font-semibold leading-4 text-espresso sm:text-sm">{{ item.name }}</span>
          <strong class="mt-1 block text-sm text-cocoa">{{ lowestPrice(item) | currency:'INR':'symbol':'1.0-0':'en-IN' }}</strong>
        </span>
      </a>
    </ng-template>

    @if (recent().length) {
      <section class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8" aria-label="Recently viewed">
        <h2 class="font-display text-xl font-bold text-espresso sm:text-3xl">Recently viewed</h2>
        <div class="hide-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">
          @for (item of recent(); track item.catalogueId) {
            <div class="w-36 shrink-0 sm:w-52">
              <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: item }" />
            </div>
          }
        </div>
      </section>
    }

    <section class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8" aria-label="Categories you may like">
      <h2 class="font-display text-xl font-bold text-espresso sm:text-3xl">People also explore</h2>
      <div class="hide-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">
        @for (category of categories(); track category.name) {
          <a [routerLink]="['/cakes', category.name]" class="w-20 shrink-0 text-center sm:w-28">
            <img [src]="category.image" alt="" loading="lazy" class="aspect-square w-full rounded-full border-2 border-white object-cover shadow-card" />
            <span class="mt-1.5 block text-[11px] font-semibold leading-4 text-espresso sm:text-sm">{{ category.name }}</span>
          </a>
        }
      </div>
    </section>

    @if (others().length) {
      <section class="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8" aria-label="Other products">
        <h2 class="font-display text-xl font-bold text-espresso sm:text-3xl">More treats to try</h2>
        <div class="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          @for (item of others(); track item.catalogueId) {
            <ng-container [ngTemplateOutlet]="card" [ngTemplateOutletContext]="{ $implicit: item }" />
          }
        </div>
      </section>
    }

    <app-reviews />

    <!-- Shop facts -->
    <section class="bg-white/60 px-4 py-6 text-center text-espresso" aria-label="About our shop">
      <div class="mx-auto grid max-w-5xl grid-cols-3 gap-3">
        <p><strong class="block text-lg sm:text-2xl">★ {{ google.rating }}</strong><span class="text-[11px] text-cocoa/65 sm:text-sm">Google rating</span></p>
        <p><strong class="block text-lg sm:text-2xl">{{ google.reviewCount }}</strong><span class="text-[11px] text-cocoa/65 sm:text-sm">Google reviews</span></p>
        <p><strong class="block text-lg sm:text-2xl">100%</strong><span class="text-[11px] text-cocoa/65 sm:text-sm">Eggless cakes</span></p>
      </div>
      <div class="mx-auto mt-5 grid max-w-5xl gap-3 border-t border-cocoa/10 pt-5 text-sm sm:grid-cols-3">
        <p><strong class="block">Gwalior delivery</strong><span class="text-xs text-cocoa/65">Freshly made to order</span></p>
        <p><strong class="block">Order on WhatsApp</strong><span class="text-xs text-cocoa/65">We confirm every order with you</span></p>
        <p>
          <strong class="block">Need help?</strong>
          <a href="https://wa.me/919131138005" target="_blank" rel="noopener noreferrer" class="text-xs font-bold text-caramel underline">Chat with us</a>
        </p>
      </div>
      <p class="mx-auto mt-5 max-w-3xl border-t border-cocoa/10 pt-4 text-[11px] leading-5 text-cocoa/55">
        Royal Cake Bakery · Near Bija Sen Mata Mandir, Khallashipura, Shinde Ki Chhawani, Gwalior 474012 · +91 91311 38005
      </p>
    </section>
  `
})
export class DetailExtrasComponent {
  private readonly menu = inject(MenuService);
  readonly item = input.required<MenuItem>();
  readonly google = GOOGLE_BUSINESS_PROFILE;
  private readonly recentIds = signal<string[]>([]);

  readonly recent = computed(() => {
    const items = this.menu.data().items;
    return this.recentIds()
      .map(id => items.find(item => item.catalogueId === id))
      .filter((item): item is MenuItem => !!item);
  });

  readonly categories = computed(() => {
    const data = this.menu.data();
    return data.categories
      .filter(category => category.name !== this.item().category)
      .map(category => ({
        name: category.name,
        image: data.items.find(item => item.category === category.name)?.imageUrl || '/images/cake-main.png'
      }));
  });

  /** A mix from other categories: the second cake of each, so it differs from the rows above. */
  readonly others = computed(() => {
    const items = this.menu.data().items.filter(item => item.category !== this.item().category);
    const names = [...new Set(items.map(item => item.category))];
    return names
      .map(name => items.filter(item => item.category === name)[1])
      .filter((item): item is MenuItem => !!item)
      .slice(0, 8);
  });

  constructor() {
    // Show what was seen before this cake, then remember this one.
    effect(() => {
      const id = this.item().catalogueId;
      const previous = this.readRecent().filter(value => value !== id);
      this.recentIds.set(previous);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...previous].slice(0, 9)));
      } catch {
        // Storage is blocked: the row just stays empty on later pages.
      }
    });
  }

  lowestPrice(item: MenuItem): number {
    return item.variants.length ? Math.min(...item.variants.map(variant => variant.price)) : 0;
  }

  scrollUp(): void {
    window.scrollTo({ top: 0 });
  }

  private readRecent(): string[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
      return Array.isArray(saved) ? saved.filter(value => typeof value === 'string') : [];
    } catch {
      return [];
    }
  }
}
