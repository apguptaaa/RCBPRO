import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuItem } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';

const LIMIT = 8;

/**
 * With `itemId`: other cakes from the same category.
 * Without it: one cake from each of the other categories.
 */
@Component({
  selector: 'app-related-cakes',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    @if (items().length) {
      <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" [attr.aria-label]="heading()">
        <h2 class="font-display text-2xl font-bold text-espresso sm:text-3xl">{{ heading() }}</h2>
        <div class="hide-scrollbar mt-4 flex snap-x gap-3 overflow-x-auto pb-3 sm:gap-4">
          @for (item of items(); track item.catalogueId) {
            <a
              [routerLink]="['/menu', item.catalogueId]"
              (click)="scrollUp()"
              class="group w-40 shrink-0 snap-start overflow-hidden rounded-2xl border border-caramel/30 bg-cream shadow-card transition duration-300 hover:-translate-y-1 hover:border-caramel sm:w-56">
              <div class="aspect-square overflow-hidden bg-sand">
                <img [src]="item.imageUrl" [alt]="item.name" loading="lazy"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              </div>
              <div class="p-3">
                <h3 class="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-espresso">{{ item.name }}</h3>
                <p class="mt-1 text-xs text-cocoa/60">
                  From <strong class="text-cocoa">{{ lowestPrice(item) | currency:'INR':'symbol':'1.0-0':'en-IN' }}</strong>
                </p>
              </div>
            </a>
          }
        </div>
      </section>
    }
  `
})
export class RelatedCakesComponent {
  private readonly menu = inject(MenuService);
  readonly category = input.required<string>();
  readonly itemId = input('');
  readonly heading = input('You may also like');

  readonly items = computed(() => {
    const all = this.menu.data().items;
    if (this.itemId()) {
      return all
        .filter(item => item.category === this.category() && item.catalogueId !== this.itemId())
        .slice(0, LIMIT);
    }

    const picked = new Map<string, MenuItem>();
    for (const item of all) {
      if (item.category !== this.category() && !picked.has(item.category)) {
        picked.set(item.category, item);
      }
    }
    return [...picked.values()].slice(0, LIMIT);
  });

  lowestPrice(item: MenuItem): number {
    return item.variants.length ? Math.min(...item.variants.map(variant => variant.price)) : 0;
  }

  scrollUp(): void {
    window.scrollTo({ top: 0 });
  }
}
