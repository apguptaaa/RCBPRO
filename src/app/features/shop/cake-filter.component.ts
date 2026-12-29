import { Component, HostListener, computed, input, model, signal } from '@angular/core';
import { MenuItem } from '../../core/models/menu.model';

export type CakeSort = 'recommended' | 'low' | 'high';

export interface CakeFilters {
  min: number | null;
  max: number | null;
  types: string[];
  flavours: string[];
  addOns: ('Yes' | 'No')[];
}

export const NO_FILTERS: CakeFilters = { min: null, max: null, types: [], flavours: [], addOns: [] };

const FLAVOURS = [
  'Chocolate', 'Truffle', 'Butterscotch', 'Pineapple', 'Red Velvet', 'Vanilla', 'Black Forest',
  'White Forest', 'Blueberry', 'Strawberry', 'Mango', 'Coffee', 'Fruit', 'Kit Kat', 'Oreo', 'Rasmalai'
];

export function cakePrice(item: MenuItem): number {
  return item.variants.length ? Math.min(...item.variants.map(variant => variant.price)) : 0;
}

/** A flavour counts when the item's name or one of its size/flavour options mentions it. */
function hasFlavour(item: MenuItem, flavour: string): boolean {
  const text = [item.name, ...item.variants.map(variant => variant.name)].join(' ').toLowerCase();
  return text.includes(flavour.toLowerCase());
}

export function filterAndSort(
  items: MenuItem[],
  filters: CakeFilters,
  sort: CakeSort,
  hasAddOns: (item: MenuItem) => boolean
): MenuItem[] {
  const result = items.filter(item => {
    const price = cakePrice(item);
    return (filters.min === null || price >= filters.min)
      && (filters.max === null || price <= filters.max)
      && (!filters.types.length || filters.types.includes(item.category))
      && (!filters.flavours.length || filters.flavours.some(flavour => hasFlavour(item, flavour)))
      && (!filters.addOns.length || filters.addOns.includes(hasAddOns(item) ? 'Yes' : 'No'));
  });
  if (sort !== 'recommended') {
    result.sort((a, b) => (cakePrice(a) - cakePrice(b)) * (sort === 'low' ? 1 : -1));
  }
  return result;
}

type Tab = 'Price' | 'Cake Type' | 'Flavour' | 'Add-ons';

/** Sort and Filter: a bottom sheet on phones, a centred modal on larger screens. */
@Component({
  selector: 'app-cake-filter',
  standalone: true,
  template: `
    <div class="flex gap-2 md:justify-end">
      <button type="button" (click)="open('sort')" class="flex-1 rounded-full border border-cocoa/20 bg-cream px-5 py-2.5 text-sm font-bold text-cocoa shadow-sm md:flex-none">
        ⇅ Sort
      </button>
      <button type="button" (click)="open('filter')" class="flex-1 rounded-full border border-cocoa/20 bg-cream px-5 py-2.5 text-sm font-bold text-cocoa shadow-sm md:flex-none">
        ☰ Filter
        @if (activeCount()) {
          <span class="ml-1 rounded-full bg-caramel px-2 py-0.5 text-[10px] text-white">{{ activeCount() }}</span>
        }
      </button>
    </div>

    @if (panel()) {
      <div class="fixed inset-0 z-[60] flex items-end justify-center bg-black/55 md:items-center md:p-6" (click)="close()">
        <section
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="panel() === 'sort' ? 'Sort cakes' : 'Filter cakes'"
          class="sheet flex max-h-[85dvh] w-full flex-col rounded-t-3xl bg-cream text-espresso shadow-2xl md:max-w-2xl md:rounded-3xl"
          (click)="$event.stopPropagation()">
          <header class="flex items-center justify-between border-b border-cocoa/10 px-5 py-4">
            <h2 class="font-bold">
              {{ panel() === 'sort' ? 'Sort' : 'Filters' }}
              @if (panel() === 'filter') {
                <span class="text-sm font-normal text-cocoa/55">({{ draftCount() }} available)</span>
              }
            </h2>
            <button type="button" (click)="close()" aria-label="Close" class="grid h-9 w-9 place-items-center rounded-full bg-sand text-xl">×</button>
          </header>

          @if (panel() === 'sort') {
            <div class="p-3 pb-6">
              @for (option of sortOptions; track option.value) {
                <label class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold hover:bg-sand/50">
                  <input type="radio" name="cake-sort" class="h-4 w-4 accent-[#3a241b]" [checked]="sort() === option.value" (change)="pickSort(option.value)" />
                  {{ option.label }}
                </label>
              }
            </div>
          } @else {
            <div class="flex h-[26rem] min-h-0 shrink">
              <div class="w-32 shrink-0 border-r border-cocoa/10 sm:w-44">
                @for (name of tabs(); track name) {
                  <button type="button" (click)="tab.set(name)" [attr.aria-pressed]="tab() === name"
                    [class]="'block w-full border-l-4 px-4 py-4 text-left text-sm font-bold ' + (tab() === name ? 'border-caramel bg-sand/60' : 'border-transparent text-cocoa/60')">
                    {{ name }}
                  </button>
                }
              </div>
              <div class="min-w-0 flex-1 overflow-y-auto p-4">
                @if (tab() === 'Price') {
                  <p class="text-sm font-bold">Select price range</p>
                  <div class="mt-4 flex gap-3">
                    <label class="min-w-0 flex-1 text-xs text-cocoa/60">Min ₹
                      <input type="number" class="mt-1 w-full rounded-lg border border-cocoa/20 bg-white px-2 py-2 text-base text-espresso" [value]="low()" (change)="setMin($any($event.target).value)" />
                    </label>
                    <label class="min-w-0 flex-1 text-xs text-cocoa/60">Max ₹
                      <input type="number" class="mt-1 w-full rounded-lg border border-cocoa/20 bg-white px-2 py-2 text-base text-espresso" [value]="high()" (change)="setMax($any($event.target).value)" />
                    </label>
                  </div>
                  <input type="range" aria-label="Minimum price" class="mt-6 w-full accent-[#3a241b]" [min]="bounds().min" [max]="bounds().max" [value]="low()" (input)="setMin($any($event.target).value)" />
                  <input type="range" aria-label="Maximum price" class="mt-3 w-full accent-[#3a241b]" [min]="bounds().min" [max]="bounds().max" [value]="high()" (input)="setMax($any($event.target).value)" />
                } @else {
                  @for (option of options(); track option.name) {
                    <label class="flex cursor-pointer items-center gap-3 py-2 text-sm">
                      <input type="checkbox" class="h-5 w-5 accent-[#3a241b]" [checked]="isChecked(option.name)" (change)="toggle(option.name)" />
                      <span>{{ option.name }} <span class="text-cocoa/50">({{ option.count }})</span></span>
                    </label>
                  }
                }
              </div>
            </div>
            <footer class="grid grid-cols-2 gap-3 border-t border-cocoa/10 p-4">
              <button type="button" (click)="reset()" class="rounded-xl border border-cocoa/30 py-3 text-sm font-bold">Reset all</button>
              <button type="button" (click)="apply()" class="rounded-xl bg-cocoa py-3 text-sm font-bold text-cream">Apply</button>
            </footer>
          }
        </section>
      </div>
    }
  `,
  styles: [`
    .sheet { animation: sheet-up .25s ease-out both; padding-bottom: env(safe-area-inset-bottom); }
    @keyframes sheet-up { from { transform: translateY(3rem); opacity: .4; } }
  `]
})
export class CakeFilterComponent {
  readonly items = input.required<MenuItem[]>();
  readonly hasAddOns = input.required<(item: MenuItem) => boolean>();
  readonly filters = model.required<CakeFilters>();
  readonly sort = model.required<CakeSort>();

  readonly panel = signal<'sort' | 'filter' | null>(null);
  readonly tab = signal<Tab>('Price');
  readonly draft = signal<CakeFilters>(NO_FILTERS);

  readonly sortOptions: { value: CakeSort; label: string }[] = [
    { value: 'recommended', label: 'Recommended' },
    { value: 'low', label: 'Price: Low to High' },
    { value: 'high', label: 'Price: High to Low' }
  ];

  readonly bounds = computed(() => {
    const prices = this.items().map(cakePrice);
    return prices.length ? { min: Math.min(...prices), max: Math.max(...prices) } : { min: 0, max: 0 };
  });
  readonly low = computed(() => this.draft().min ?? this.bounds().min);
  readonly high = computed(() => this.draft().max ?? this.bounds().max);
  readonly draftCount = computed(() =>
    filterAndSort(this.items(), this.draft(), 'recommended', this.hasAddOns()).length);

  private readonly types = computed(() => [...new Set(this.items().map(item => item.category))]);
  readonly tabs = computed<Tab[]>(() =>
    this.types().length > 1 ? ['Price', 'Cake Type', 'Flavour', 'Add-ons'] : ['Price', 'Flavour', 'Add-ons']);

  readonly options = computed(() => {
    const items = this.items();
    const tab = this.tab();
    const names = tab === 'Cake Type' ? this.types() : tab === 'Flavour' ? FLAVOURS : ['Yes', 'No'];
    return names
      .map(name => ({
        name,
        count: items.filter(item => tab === 'Cake Type' ? item.category === name
          : tab === 'Flavour' ? hasFlavour(item, name)
          : this.hasAddOns()(item) === (name === 'Yes')).length
      }))
      .filter(option => option.count > 0);
  });

  readonly activeCount = computed(() => {
    const filters = this.filters();
    return (filters.min !== null || filters.max !== null ? 1 : 0)
      + filters.types.length + filters.flavours.length + filters.addOns.length;
  });

  open(panel: 'sort' | 'filter'): void {
    this.draft.set(this.filters());
    this.tab.set('Price');
    this.panel.set(panel);
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.panel.set(null);
  }

  pickSort(value: CakeSort): void {
    this.sort.set(value);
    this.close();
  }

  setMin(value: string): void {
    const min = Math.min(Number(value) || this.bounds().min, this.high());
    this.draft.update(draft => ({ ...draft, min: min <= this.bounds().min ? null : min }));
  }

  setMax(value: string): void {
    const max = Math.max(Number(value) || this.bounds().max, this.low());
    this.draft.update(draft => ({ ...draft, max: max >= this.bounds().max ? null : max }));
  }

  isChecked(name: string): boolean {
    return (this.draft()[this.key()] as string[]).includes(name);
  }

  toggle(name: string): void {
    const key = this.key();
    this.draft.update(draft => {
      const list = draft[key] as string[];
      return { ...draft, [key]: list.includes(name) ? list.filter(value => value !== name) : [...list, name] };
    });
  }

  reset(): void {
    this.draft.set(NO_FILTERS);
  }

  apply(): void {
    this.filters.set(this.draft());
    this.close();
  }

  private key(): 'types' | 'flavours' | 'addOns' {
    return this.tab() === 'Cake Type' ? 'types' : this.tab() === 'Flavour' ? 'flavours' : 'addOns';
  }
}
