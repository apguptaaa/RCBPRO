import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminGift, GiftDraft } from '../../core/data/gift.models';
import { AdminProduct } from '../../core/data/admin-catalog.models';
import { AdminDataService } from '../../core/services/admin-data.service';
import { GiftDataService } from '../../core/services/gift-data.service';
import { ShimmerComponent } from '../../shared/shimmer.component';

@Component({
  selector: 'app-gift-editor',
  standalone: true,
  imports: [FormsModule, ShimmerComponent],
  template: `
    @if (loading()) { <app-shimmer /> }
    <section class="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,.7fr)]">
      <div class="rounded-2xl border border-cocoa/10 bg-white/70 p-4 shadow-soft sm:p-5">
        <h2 class="font-display text-xl font-bold text-espresso">Spin-wheel gifts</h2>
        <p class="mt-1 text-xs text-cocoa/55">Every spin wins one of these. Each gift is one of your existing products. A higher weight comes up more often.</p>

        @if (message()) { <p class="mt-3 rounded-lg bg-sand/60 p-3 text-sm text-cocoa" role="status">{{ message() }}</p> }

        <div class="mt-4 space-y-3">
          @for (gift of gifts(); track gift.id) {
            <article class="flex items-center gap-3 rounded-xl border border-cocoa/10 bg-white p-3" [class.opacity-50]="!gift.active">
              @if (gift.product) {
                <img [src]="gift.product.image" [alt]="gift.product.name" class="h-14 w-14 shrink-0 rounded-lg bg-sand object-cover" />
              } @else {
                <div class="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-sand text-[10px] font-bold text-cocoa/60">No item</div>
              }
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold text-espresso">{{ gift.label }}</p>
                <p class="truncate text-xs text-cocoa/65">{{ gift.product ? gift.product.name : 'Mapped item was deleted. Pick another item.' }}</p>
                <p class="text-[11px] text-cocoa/55">Weight {{ gift.weight }} · {{ gift.active ? 'On the wheel' : 'Hidden' }}</p>
              </div>
              <div class="flex shrink-0 gap-2">
                <button type="button" (click)="edit(gift)" class="rounded-lg border border-cocoa/15 px-3 py-2 text-xs font-bold text-cocoa hover:bg-sand">Edit</button>
                <button type="button" (click)="remove(gift)" class="rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50">Delete</button>
              </div>
            </article>
          } @empty {
            @if (!loading()) { <p class="text-sm text-cocoa/60">No gifts yet. Add your first gift on the right.</p> }
          }
        </div>
      </div>

      <div class="rounded-2xl border border-cocoa/10 bg-white/70 p-4 shadow-soft sm:p-5">
        <h3 class="font-display text-lg font-bold text-espresso">{{ draft.id ? 'Edit gift' : 'Add gift' }}</h3>
        <div class="mt-3 space-y-3">
          <label class="block text-sm font-bold text-cocoa">Label on the wheel
            <input [(ngModel)]="draft.label" name="giftLabel" maxlength="80" placeholder="Free pastry" class="admin-field" style="font-size: 16px" />
          </label>
          <label class="block text-sm font-bold text-cocoa">Existing item
            <select [(ngModel)]="draft.productId" name="giftProduct" class="admin-field" style="font-size: 16px">
              <option [ngValue]="null">Select an item</option>
              @for (product of products(); track product.id) {
                <option [ngValue]="product.id">{{ product.name }}</option>
              }
            </select>
          </label>
          <label class="block text-sm font-bold text-cocoa">Weight (1 to 1000)
            <input type="number" [(ngModel)]="draft.weight" name="giftWeight" min="1" max="1000" class="admin-field" style="font-size: 16px" />
          </label>
          <label class="flex items-center gap-2 text-sm font-bold text-cocoa">
            <input type="checkbox" [(ngModel)]="draft.active" name="giftActive" /> Show on the wheel
          </label>
        </div>
        <div class="mt-4 flex gap-2">
          <button type="button" (click)="save()" [disabled]="saving()" class="min-h-11 flex-1 rounded-xl bg-cocoa px-4 text-sm font-bold text-cream disabled:opacity-50">
            {{ saving() ? 'Saving…' : draft.id ? 'Update gift' : 'Add gift' }}
          </button>
          @if (draft.id) {
            <button type="button" (click)="reset()" class="min-h-11 rounded-xl border border-cocoa/15 px-4 text-sm font-bold text-cocoa">Cancel</button>
          }
        </div>
      </div>
    </section>
  `
})
export class GiftEditorComponent implements OnInit {
  private readonly giftData = inject(GiftDataService);
  private readonly adminData = inject(AdminDataService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');
  readonly gifts = signal<AdminGift[]>([]);
  readonly products = signal<AdminProduct[]>([]);
  draft: GiftDraft = this.empty();

  async ngOnInit(): Promise<void> {
    try {
      const [gifts, catalog] = await Promise.all([this.giftData.getAdminGifts(), this.adminData.getAdminCatalog()]);
      this.gifts.set(gifts);
      this.products.set(catalog.products);
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not load gifts.');
    } finally {
      this.loading.set(false);
    }
  }

  edit(gift: AdminGift): void {
    this.draft = { id: gift.id, label: gift.label, productId: gift.productId, weight: gift.weight, active: gift.active };
    this.message.set('');
  }

  reset(): void {
    this.draft = this.empty();
  }

  async save(): Promise<void> {
    if (!this.draft.label.trim() || this.draft.productId === null) {
      this.message.set('Enter a label and pick an existing item.');
      return;
    }
    this.saving.set(true);
    this.message.set('');
    try {
      await this.giftData.saveGift({ ...this.draft, label: this.draft.label.trim(), weight: Number(this.draft.weight) || 10 });
      this.gifts.set(await this.giftData.getAdminGifts());
      this.reset();
      this.message.set('Saved.');
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not save the gift.');
    } finally {
      this.saving.set(false);
    }
  }

  async remove(gift: AdminGift): Promise<void> {
    if (!confirm(`Delete the gift "${gift.label}"?`)) return;
    try {
      await this.giftData.deleteGift(gift.id);
      this.gifts.update(list => list.filter(item => item.id !== gift.id));
      if (this.draft.id === gift.id) this.reset();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not delete the gift.');
    }
  }

  private empty(): GiftDraft {
    return { label: '', productId: null, weight: 10, active: true };
  }
}
