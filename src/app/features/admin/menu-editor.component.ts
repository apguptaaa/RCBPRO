import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminAddon, AdminCategory, AdminProduct, AdminSubcategory } from '../../core/data/admin-catalog.models';
import { DEFAULT_FLAVOURS } from '../../core/data/catalog.data';
import { AdminDataService } from '../../core/services/admin-data.service';

// Kept outside the component so the chosen category survives a reload of the lists.
const lastCategory = signal('');

/** Partner-app style menu. Phone: category list, then its items. Desktop: both side by side. */
@Component({
  selector: 'app-menu-editor',
  standalone: true,
  imports: [CurrencyPipe, FormsModule],
  template: `
    <div class="mt-3 grid items-start gap-3 md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside [class]="'rounded-2xl bg-white p-2 md:sticky md:top-4 md:block md:max-h-[85vh] md:overflow-y-auto ' + (selected() ? 'hidden' : 'block')">
        <input [ngModel]="categorySearch()" (ngModelChange)="categorySearch.set($event)" aria-label="Search categories" placeholder="Search categories" class="admin-field" />
        @for (c of categories(); track c.id) {
          @if (matches(c.name, categorySearch())) {
            <button type="button" (click)="choose(c.id)" [attr.aria-current]="current()?.id === c.id"
              [class]="'flex min-h-12 w-full items-center justify-between gap-2 border-b border-cocoa/10 px-3 text-left text-sm font-bold md:rounded-lg md:border-0 ' + (current()?.id === c.id ? 'text-espresso md:bg-sand' : 'text-cocoa')">
              <span class="min-w-0 truncate">{{ c.name }}{{ c.active ? '' : ' (hidden)' }}</span>
              <span>{{ itemsOf(c.name).length }}</span>
            </button>
          }
        }
        <button type="button" (click)="addCategory.emit()" class="mt-2 min-h-11 w-full rounded-xl border border-dashed border-cocoa/30 text-sm font-bold text-cocoa">+ Add category</button>
      </aside>

      @if (current(); as cat) {
        <section [class]="'min-w-0 rounded-2xl bg-white p-3 md:block ' + (selected() ? 'block' : 'hidden')">
          <button type="button" (click)="choose('')" class="min-h-10 text-sm font-bold text-cocoa md:hidden">← All categories</button>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="font-display text-xl font-bold text-espresso">{{ cat.name }}</h2>
            <div class="flex flex-wrap gap-2">
              <button type="button" (click)="editCategory.emit(cat)" class="min-h-10 rounded-full border border-cocoa/20 px-3 text-xs font-bold text-cocoa">Edit category</button>
              <button type="button" (click)="toggleMapping()" [attr.aria-expanded]="mapping()" class="min-h-10 rounded-full border border-cocoa/20 px-3 text-xs font-bold text-cocoa">Map items</button>
              <button type="button" (click)="addItem.emit(cat.name)" class="min-h-10 rounded-full bg-cocoa px-3 text-xs font-bold text-cream">+ Add item</button>
            </div>
          </div>

          @if (mapping()) {
            <div class="mt-2 rounded-xl bg-cream p-3">
              <p class="text-xs text-cocoa">Ticked items move from their current category to {{ cat.name }}.</p>
              <div class="mt-2 grid gap-2 sm:grid-cols-2">
                <input [ngModel]="itemSearch()" (ngModelChange)="itemSearch.set($event)" aria-label="Search items" placeholder="Search items" class="admin-field" />
                <select [(ngModel)]="subcategory" aria-label="Subcategory" class="admin-field">
                  <option value="">No subcategory</option>
                  @for (s of subcategories(); track s.id) { @if (s.categoryId === cat.id) { <option [value]="s.name">{{ s.name }}</option> } }
                </select>
              </div>
              <div class="mt-2 max-h-60 overflow-y-auto">
                @for (p of products(); track p.id) {
                  @if (p.category !== cat.name && matches(p.name, itemSearch())) {
                    <label class="flex min-h-10 items-center gap-2 text-sm text-espresso">
                      <input type="checkbox" [checked]="picked().includes(p.id)" (change)="pick(p.id)" class="h-4 w-4 accent-cocoa" />
                      <span class="min-w-0 flex-1 truncate">{{ p.name }}</span>
                      <span class="text-xs text-cocoa/70">{{ p.category }}</span>
                    </label>
                  }
                }
              </div>
              <button type="button" (click)="moveHere(cat.name)" [disabled]="!picked().length || saving()" class="mt-2 min-h-10 rounded-full bg-cocoa px-4 text-xs font-bold text-cream disabled:opacity-50">
                {{ saving() ? 'Moving…' : 'Move ' + picked().length + ' items here' }}
              </button>
            </div>
          }
          @if (message()) { <p class="mt-2 text-xs text-red-700" role="alert">{{ message() }}</p> }

          <div class="mt-2 grid gap-x-5 xl:grid-cols-2">
            @for (p of itemsOf(cat.name); track p.id) {
              <article class="min-w-0 border-t border-cocoa/10 py-2">
                <div class="flex items-center gap-3">
                  <button type="button" (click)="editItem.emit(p)" [attr.aria-label]="'Edit ' + p.name" class="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <img [src]="p.image" alt="" class="h-14 w-14 shrink-0 rounded-xl bg-sand object-cover" />
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm font-bold text-espresso">{{ p.name }}</span>
                      @if (p.badge) { <span class="block truncate text-xs font-bold text-caramel">{{ p.badge }}</span> }
                      <span class="block truncate text-xs text-cocoa/70">{{ p.price | currency:'INR':'symbol':'1.0-0' }}{{ p.subcategory ? ', ' + p.subcategory : '' }}{{ p.active ? '' : ', hidden' }}</span>
                    </span>
                  </button>
                  <button type="button" role="switch" [attr.aria-checked]="p.in_stock !== false" [disabled]="busy()" (click)="stock.emit(p)"
                    [class]="'min-h-9 rounded-full px-3 text-xs font-bold ' + (p.in_stock !== false ? 'bg-sage text-white' : 'bg-red-100 text-red-700')">
                    {{ p.in_stock !== false ? 'In stock' : 'Out of stock' }}
                  </button>
                </div>
                <div class="flex flex-wrap gap-5 text-xs font-bold text-cocoa [&>button]:min-h-9">
                  <button type="button" (click)="editItem.emit(p)">Edit</button>
                  <button type="button" (click)="copyItem.emit(p)">Copy</button>
                  <button type="button" (click)="removeItem.emit(p)" class="text-red-700">Delete</button>
                  <button type="button" (click)="toggle(p.id)" [attr.aria-expanded]="open() === p.id">Add-ons ({{ addonsOf(p.id).length }})</button>
                </div>
                @if (open() === p.id) {
                  <div class="rounded-xl bg-cream p-3 text-sm text-cocoa">
                    @for (a of addonsOf(p.id); track a.id) {
                      <div class="flex justify-between gap-2 py-1">
                        <span>{{ a.name }}, {{ a.price | currency:'INR':'symbol':'1.0-0' }}{{ a.product_id ? '' : ' (all items)' }}{{ a.active ? '' : ' (hidden)' }}</span>
                        <button type="button" (click)="removeAddon.emit(a)" class="text-xs font-bold text-red-700">Delete</button>
                      </div>
                    }
                    <div class="mt-2 flex flex-wrap gap-2">
                      <input [(ngModel)]="name" aria-label="Add-on name" placeholder="Add-on name" maxlength="100" class="admin-field min-w-0 flex-1" />
                      <input [(ngModel)]="price" aria-label="Add-on price" type="number" min="0" placeholder="Price" class="admin-field w-24" />
                      <button type="button" (click)="addAddon(p.id)" [disabled]="saving()" class="rounded-xl bg-cocoa px-4 text-xs font-bold text-cream disabled:opacity-50">Add add-on</button>
                    </div>
                  </div>
                }
              </article>
            } @empty {
              <p class="py-4 text-sm text-cocoa/70">No items yet. Use “+ Add item” or “Map items”.</p>
            }
          </div>
        </section>
      }
    </div>
  `
})
export class MenuEditorComponent {
  private readonly data = inject(AdminDataService);
  readonly categories = input.required<AdminCategory[]>();
  readonly subcategories = input.required<AdminSubcategory[]>();
  readonly products = input.required<AdminProduct[]>();
  readonly addons = input.required<AdminAddon[]>();
  readonly busy = input(false);

  readonly addCategory = output<void>();
  readonly editCategory = output<AdminCategory>();
  readonly addItem = output<string>();
  readonly editItem = output<AdminProduct>();
  readonly copyItem = output<AdminProduct>();
  readonly removeItem = output<AdminProduct>();
  readonly stock = output<AdminProduct>();
  readonly removeAddon = output<AdminAddon>();
  readonly changed = output<void>();

  readonly selected = lastCategory;
  readonly open = signal(0);
  readonly mapping = signal(false);
  readonly picked = signal<number[]>([]);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly categorySearch = signal('');
  readonly itemSearch = signal('');
  subcategory = '';
  name = '';
  price: number | null = null;

  /** Desktop shows the first category until one is chosen. */
  current(): AdminCategory | undefined {
    return this.categories().find(c => c.id === this.selected()) ?? this.categories()[0];
  }

  matches(text: string, query: string): boolean {
    return text.toLowerCase().includes(query.trim().toLowerCase());
  }

  choose(id: string): void {
    this.selected.set(id);
    this.open.set(0);
    this.mapping.set(false);
    this.message.set('');
  }

  toggleMapping(): void {
    this.mapping.update(value => !value);
    this.picked.set([]);
    this.itemSearch.set('');
    this.subcategory = '';
  }

  pick(id: number): void {
    this.picked.update(ids => ids.includes(id) ? ids.filter(i => i !== id) : [...ids, id]);
  }

  async moveHere(category: string): Promise<void> {
    this.saving.set(true);
    this.message.set('');
    let failed = 0;
    for (const p of this.products().filter(item => this.picked().includes(item.id))) {
      try {
        await this.data.saveProduct({
          ...p,
          category,
          subcategory: this.subcategory,
          flavours: p.flavours?.length ? p.flavours : [...DEFAULT_FLAVOURS]
        });
      } catch {
        failed++;
      }
    }
    this.saving.set(false);
    this.picked.set([]);
    if (failed) this.message.set(`${failed} items could not be moved. Try them again.`);
    else this.mapping.set(false);
    this.changed.emit();
  }

  itemsOf(category: string): AdminProduct[] {
    return this.products().filter(p => p.category === category);
  }

  addonsOf(productId: number): AdminAddon[] {
    return this.addons().filter(a => !a.product_id || a.product_id === productId);
  }

  toggle(id: number): void {
    this.open.set(this.open() === id ? 0 : id);
    this.name = '';
    this.price = null;
    this.message.set('');
  }

  async addAddon(productId: number): Promise<void> {
    const name = this.name.trim();
    if (!name || this.price === null || this.price < 0) {
      this.message.set('Enter an add-on name and price.');
      return;
    }
    if (this.addonsOf(productId).some(a => a.name.trim().toLowerCase() === name.toLowerCase())) {
      this.message.set('This item already has an add-on with this name.');
      return;
    }
    this.saving.set(true);
    this.message.set('');
    try {
      await this.data.saveAddon({ name, price: this.price, description: '', image: '', active: true, product_id: productId });
      this.name = '';
      this.price = null;
      this.changed.emit();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'The add-on could not be saved.');
    } finally {
      this.saving.set(false);
    }
  }
}
