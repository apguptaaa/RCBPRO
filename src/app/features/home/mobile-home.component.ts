import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MenuItem } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';
import { StoreService } from '../../core/services/store.service';
import { NewYearCarouselComponent } from '../../shared/new-year/new-year-carousel.component';
import { readLayout, readPromos } from '../../core/data/home-layout';
import { ContentService } from '../../core/services/content.service';

const PLACEHOLDER = '/images/cake-main.png';

/** App-style home sections, shown on phones only. */
@Component({
  selector: 'app-mobile-home',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, NewYearCarouselComponent],
  styles: ':host { display: flex; flex-direction: column; } :host > * { width: 100%; }',
  template: `
    <!-- Banners from the admin panel (phone and desktop) -->
    @if (store.banners().length) {
      <div [style.order]="order('banner')" class="hide-scrollbar mx-auto flex max-w-7xl snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-3">
        @for (banner of store.banners(); track banner.id) {
          <a [href]="banner.link || '/cakes'" class="relative block h-40 w-full shrink-0 snap-center overflow-hidden rounded-2xl bg-espresso shadow-card md:h-72">
            <img [src]="banner.image" [alt]="banner.title" class="h-full w-full object-cover" />
            <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 text-white">
              <strong class="block font-display text-lg leading-tight md:text-3xl">{{ banner.title }}</strong>
              <span class="block text-xs md:text-sm">{{ banner.subtitle }}</span>
            </span>
          </a>
        }
      </div>
    }

    <!-- Banner: the three-photo carousel during New Year -->
    <div [style.order]="order('banner')" class="mt-3 md:hidden">
    @if (store.banners().length) {
    } @else if (newYear) {
      <app-new-year-carousel />
    } @else {
      <a routerLink="/cakes" class="mx-4 flex h-36 items-center justify-between gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#24150f] to-[#75402a] pl-4 text-cream shadow-card">
        <span class="min-w-0">
          <strong class="block font-display text-xl leading-tight">Freshly baked for you</strong>
          <span class="mt-1 block text-[11px] text-cream/75">100% eggless cakes in Gwalior</span>
          <span class="mt-2 inline-block rounded-full bg-[#ffd98a] px-3 py-1.5 text-[11px] font-extrabold text-espresso">Order now</span>
        </span>
        <img src="/images/cake-main.png" alt="" class="h-full w-32 shrink-0 object-cover" />
      </a>
    }

    </div>

    <!-- Round category strip -->
    <nav [style.order]="order('categories')" class="hide-scrollbar flex gap-3 overflow-x-auto px-4 pt-4 pb-2 md:hidden" aria-label="Browse categories">
      @for (category of categories(); track category.name) {
        <a [routerLink]="['/cakes', category.name]" class="w-[4.5rem] shrink-0 text-center">
          <img [src]="category.image" alt="" loading="lazy"
            class="h-[4.5rem] w-[4.5rem] rounded-2xl border border-caramel/25 bg-white object-cover shadow-card" />
          <span class="mt-1 line-clamp-2 block text-[11px] font-semibold leading-4 text-espresso">{{ category.name }}</span>
        </a>
      }
    </nav>

    <!-- Promo cards (phones only) -->
    <div [style.order]="order('promos')" class="hide-scrollbar flex gap-3 overflow-x-auto px-4 pt-2 md:hidden">
      @for (promo of promos(); track $index) {
        <a [routerLink]="['/cakes', promo.category]" class="flex h-20 w-44 shrink-0 items-center justify-between gap-2 overflow-hidden rounded-xl border border-caramel/25 bg-white pl-3 shadow-card">
          <span class="text-[11px] leading-4 text-cocoa/70">{{ promo.line }}<strong class="block text-sm text-caramel">{{ promo.title }}</strong></span>
          <img [src]="promo.image" alt="" loading="lazy" class="h-full w-20 shrink-0 object-cover" />
        </a>
      }
    </div>

    <!-- Most loved -->
    <section [style.order]="order('loved')" class="mx-auto max-w-7xl px-4 pt-6 sm:px-6 md:pt-14 lg:px-8" aria-label="Most loved">
      <h2 class="font-display text-lg font-bold text-espresso md:text-center md:text-4xl">Most Loved Treats</h2>
      <div class="mt-3 grid grid-cols-3 gap-3 md:mt-8 md:grid-cols-6 md:gap-5">
        @for (category of categories().slice(0, 6); track category.name) {
          <a [routerLink]="['/cakes', category.name]" class="text-center">
            <img [src]="category.image" alt="" loading="lazy" class="aspect-square w-full rounded-2xl object-cover shadow-card" />
            <span class="mt-1 block text-[11px] font-semibold leading-4 text-cocoa">{{ category.name }}</span>
          </a>
        }
      </div>
    </section>

    <!-- Gifts for everyone -->
    <section [style.order]="order('gifts')" class="mx-auto max-w-7xl px-4 pt-6 sm:px-6 md:pt-14 lg:px-8" aria-label="Gifts for everyone">
      <h2 class="font-display text-lg font-bold text-espresso md:text-center md:text-4xl">Gifts for Everyone</h2>
      <div class="hide-scrollbar mt-3 grid grid-flow-col grid-rows-2 gap-3 overflow-x-auto md:mt-8 md:grid-flow-row md:grid-cols-4 md:grid-rows-none md:gap-5" style="grid-auto-columns: 7.5rem">
        @for (person of people; track person.label) {
          <a [routerLink]="['/cakes', person.category]" class="text-center">
            <img [src]="person.image" [alt]="person.label" loading="lazy"
              class="h-24 w-full rounded-xl bg-sand object-cover object-top md:h-56" />
            <span class="mt-1 block text-xs font-semibold text-cocoa">{{ person.label }}</span>
          </a>
        }
      </div>
    </section>

    <!-- Bestsellers with category tabs -->
    <section [style.order]="order('bestsellers')" class="mx-auto max-w-7xl pt-6 sm:px-2 md:pt-14 lg:px-4" aria-label="Shop by bestsellers">
      <h2 class="px-4 font-display text-lg font-bold text-espresso md:text-center md:text-4xl">Shop by Bestsellers</h2>
      <div class="hide-scrollbar mt-3 flex gap-5 overflow-x-auto border-b border-cocoa/10 px-4 md:mt-8 md:justify-center md:gap-10">
        @for (tab of tabs(); track tab.name) {
          <button type="button" (click)="selectedTab.set(tab.name)" [attr.aria-pressed]="activeTab() === tab.name"
            [class]="'shrink-0 border-b-2 pb-2 text-center text-xs font-bold ' + (activeTab() === tab.name ? 'border-caramel text-espresso' : 'border-transparent text-cocoa/55')">
            <img [src]="tab.image" alt="" loading="lazy" class="mx-auto mb-1 h-11 w-11 rounded-full object-cover" />
            {{ tab.name }}
          </button>
        }
      </div>
      <div class="hide-scrollbar flex gap-3 overflow-x-auto px-4 py-3 md:grid md:grid-cols-4 md:gap-5 md:py-6">
        @for (item of bestsellers(); track item.catalogueId) {
          <a [routerLink]="['/menu', item.catalogueId]" class="w-40 shrink-0 md:w-auto">
            <img [src]="item.imageUrl" [alt]="item.name" loading="lazy" class="aspect-square w-full rounded-xl object-cover shadow-card" />
            <span class="mt-2 block truncate text-xs font-semibold text-espresso">{{ item.name }}</span>
            <strong class="text-sm text-cocoa">{{ lowestPrice(item) | currency:'INR':'symbol':'1.0-0':'en-IN' }}</strong>
          </a>
        }
      </div>
    </section>
  `
})
export class MobileHomeComponent {
  private readonly menu = inject(MenuService);
  readonly store = inject(StoreService);
  /** Same window as the New Year greeting: until January 30, 2027. */
  readonly newYear = new Date() < new Date(2027, 0, 31);
  readonly selectedTab = signal('');

  readonly categories = computed(() =>
    this.menu.data().categories.map(category => ({
      name: category.name,
      image: this.adminImage(category.name) || this.imageFor(category.name)
    })));

  private readonly content = inject(ContentService);
  private readonly layout = computed(() => readLayout(this.content.t('home.layout')));

  order(section: string): number {
    return this.layout().indexOf(section);
  }

  readonly promos = computed(() => readPromos(this.content.t('home.promos'))
    .map(promo => ({ ...promo, image: promo.image || this.imageFor(promo.category) })));

  /** Which category each person opens; change these to suit the bakery. */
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

  readonly tabs = computed(() => this.categories().slice(0, 6));
  readonly activeTab = computed(() => this.selectedTab() || this.tabs()[0]?.name || '');
  readonly bestsellers = computed(() =>
    this.menu.data().items.filter(item => item.category === this.activeTab()).slice(0, 8));

  constructor() {
    void this.loadMenu();
  }

  lowestPrice(item: MenuItem): number {
    return item.variants.length ? Math.min(...item.variants.map(variant => variant.price)) : 0;
  }

  private adminImage(name: string): string | undefined {
    return this.store.adminCategories().find(item => item.name.toLowerCase() === name.toLowerCase())?.image;
  }

  private imageFor(category: string, index = 0): string {
    const items = this.menu.data().items.filter(item => item.category === category && item.imageUrl);
    return (items[index] ?? items[0])?.imageUrl ?? PLACEHOLDER;
  }

  private async loadMenu(): Promise<void> {
    try {
      await this.menu.load();
    } catch (error) {
      console.error('Could not load the menu for the home page:', error);
    }
  }
}
