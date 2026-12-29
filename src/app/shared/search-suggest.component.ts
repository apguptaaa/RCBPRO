import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, afterNextRender, computed, inject, output, signal, viewChild } from '@angular/core';
import { MenuItem } from '../core/models/menu.model';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideSearch } from '@lucide/angular';
import { CakeSearchService } from '../core/services/cake-search.service';
import { MenuService, matchesQuery } from '../core/services/menu.service';

/** Full-screen search with suggestions, for phones. */
@Component({
  selector: 'app-search-suggest',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, LucideArrowLeft, LucideSearch],
  template: `
    <div class="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-cream pb-10 md:hidden" role="dialog" aria-label="Search cakes">
      <form role="search" class="sticky top-0 z-10 flex items-center gap-2 bg-cream p-3" (submit)="$event.preventDefault(); search(box.value)">
        <div class="flex min-w-0 flex-1 items-center gap-2 rounded-2xl border border-caramel/30 bg-white px-3 shadow-card">
          <button type="button" (click)="closed.emit()" aria-label="Back" class="text-espresso">
            <svg lucideArrowLeft [size]="23"></svg>
          </button>
          <input #box type="search" (input)="query.set(box.value)" placeholder="Search cakes..." aria-label="Search cakes"
            class="min-w-0 flex-1 bg-transparent py-3 text-base outline-none" />
          <button type="submit" aria-label="Search" class="text-caramel">
            <svg lucideSearch [size]="21"></svg>
          </button>
        </div>
      </form>

      @if (query().trim()) {
        <ul class="px-4">
          @for (item of matches(); track item.catalogueId) {
            <li>
              <a [routerLink]="['/menu', item.catalogueId]" class="flex items-center gap-3 border-b border-cocoa/10 py-2">
                <img [src]="item.imageUrl || placeholder" alt="" class="h-12 w-12 rounded-xl object-cover" />
                <span class="min-w-0 flex-1 truncate text-sm font-semibold text-espresso">{{ item.name }}</span>
              </a>
            </li>
          } @empty {
            <li class="py-6 text-center text-sm text-cocoa/70">No cake found. Try another name.</li>
          }
        </ul>
      } @else {
        <section class="px-4 pt-2">
          <h2 class="text-lg font-bold text-espresso">Gifts for Everyone</h2>
          <div class="hide-scrollbar mt-3 grid grid-flow-col grid-rows-2 gap-3 overflow-x-auto" style="grid-auto-columns: 7.5rem">
            @for (person of people; track person.label) {
              <a [routerLink]="['/cakes', person.category]" class="text-center">
                <img [src]="person.image" alt="" class="h-24 w-full rounded-2xl bg-sand object-cover object-top" />
                <span class="mt-1 block text-xs font-semibold text-cocoa">{{ person.label }}</span>
              </a>
            }
          </div>
        </section>

        <section class="px-4 pt-6">
          <h2 class="text-lg font-bold text-espresso">Gifts for Every Occasion</h2>
          <div class="hide-scrollbar mt-3 flex gap-3 overflow-x-auto">
            @for (occasion of occasions(); track occasion.label) {
              <a [routerLink]="occasion.path" class="relative h-44 w-28 shrink-0 overflow-hidden rounded-2xl bg-cocoa">
                <img [src]="occasion.image" alt="" class="h-full w-full object-cover" />
                <span class="absolute inset-x-0 top-0 bg-gradient-to-b from-espresso/85 to-transparent p-2 pb-6 text-xs font-bold text-cream">{{ occasion.label }} ›</span>
              </a>
            }
          </div>
        </section>
        <section class="px-4 pt-6">
          <h2 class="text-lg font-bold text-espresso">New Arrivals</h2>
          <div class="hide-scrollbar mt-3 flex gap-3 overflow-x-auto">
            @for (item of newArrivals(); track item.catalogueId) {
              <a [routerLink]="['/menu', item.catalogueId]" class="w-40 shrink-0">
                <img [src]="item.imageUrl || placeholder" alt="" loading="lazy" class="aspect-square w-full rounded-2xl object-cover" />
                <span class="mt-2 line-clamp-2 block text-xs font-semibold leading-4 text-espresso">{{ item.name }}</span>
                <span class="mt-1 inline-block rounded bg-red-700 px-2 py-0.5 text-[10px] font-bold text-white">Just Launched</span>
                @if (item.variants.length) {
                  <strong class="mt-1 block text-sm text-cocoa">{{ lowestPrice(item) | currency:'INR':'symbol':'1.0-0':'en-IN' }}</strong>
                }
              </a>
            }
          </div>
        </section>
      }
    </div>
  `
})
export class SearchSuggestComponent {
  readonly closed = output<void>();
  readonly query = signal('');
  readonly placeholder = '/images/cake-main.png';
  private readonly menu = inject(MenuService);
  private readonly cakeSearch = inject(CakeSearchService);
  private readonly box = viewChild<ElementRef<HTMLInputElement>>('box');

  readonly people = [
    { label: 'Him', image: '/images/people/him.webp', category: 'Theme Cakes' },
    { label: 'Wife', image: '/images/people/wife.jfif', category: 'Anniversary Cake' },
    { label: 'Her', image: '/images/people/her.webp', category: 'Designer Cake' },
    { label: 'Husband', image: '/images/people/Husband.webp', category: 'Anniversary Cake' },
    { label: 'Boyfriend', image: '/images/people/boyfriend.webp', category: 'Bento Cake' },
    { label: 'Friends', image: '/images/people/friends.webp', category: 'Bento Cake' },
    { label: 'Girlfriend', image: '/images/people/girlfriend.webp', category: 'Bento Cake' },
    { label: 'Boy', image: '/images/people/boy.webp', category: 'Theme Cakes' }
  ];

  readonly matches = computed(() =>
    this.menu.data().items.filter(item => matchesQuery(item, this.query().trim())).slice(0, 10));

  readonly occasions = computed(() => [
    { label: 'Birthday', path: ['/cakes'], category: 'Designer Cake' },
    { label: 'Anniversary', path: ['/cakes', 'Anniversary Cake'], category: 'Anniversary Cake' },
    { label: 'Theme party', path: ['/cakes', 'Theme Cakes'], category: 'Theme Cakes' },
    { label: 'Small treat', path: ['/cakes', 'Bento Cake'], category: 'Bento Cake' }
  ].map(occasion => ({
    ...occasion,
    image: this.menu.data().items.find(item => item.category === occasion.category && item.imageUrl)?.imageUrl
      || this.placeholder
  })));

  /** The menu has no launch dates, so the items added last to menu.json count as new. */
  readonly newArrivals = computed(() =>
    this.menu.data().items.filter(item => item.imageUrl).slice(-8).reverse());

  lowestPrice(item: MenuItem): number {
    return Math.min(...item.variants.map(variant => variant.price));
  }

  constructor() {
    afterNextRender(() => this.box()?.nativeElement.focus());
    void this.menu.load().catch(error => console.error('Could not load the menu for search:', error));
  }

  search(value: string): void {
    this.closed.emit();
    void this.cakeSearch.open(value);
  }
}
