import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { LucideArrowLeft, LucideCheck, LucideChevronDown, LucideHeart, LucideShoppingBag, LucideTruck } from '@lucide/angular';
import { MenuItem, MenuModifierGroup } from '../../core/models/menu.model';
import { Product } from '../../core/models/product.model';
import { MenuService } from '../../core/services/menu.service';
import { RelatedCakesComponent } from '../../shared/related-cakes.component';
import { DetailExtrasComponent } from './detail-extras.component';
import { StoreService } from '../../core/services/store.service';
import { AccountDataService } from '../../core/services/account-data.service';
import { AdminAuthService } from '../../core/services/admin-auth.service';

@Component({
  selector: 'app-menu-item-detail',
  standalone: true,
  imports: [
    CurrencyPipe,
    RouterLink,
    LucideArrowLeft,
    LucideCheck,
    LucideChevronDown,
    LucideHeart,
    LucideShoppingBag,
    LucideTruck,
    RelatedCakesComponent,
    DetailExtrasComponent
  ],
  templateUrl: './menu-item-detail.component.html'
})
export class MenuItemDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly store = inject(StoreService);
  readonly menu = inject(MenuService);
  private readonly accountData = inject(AccountDataService);
  private readonly auth = inject(AdminAuthService);
  readonly aboutTabs = ['Description', 'Details', 'Care & delivery'];
  readonly aboutTab = signal('Description');
  private readonly routeParams = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap
  });
  readonly loading = signal(true);
  readonly loadError = signal('');
  readonly selectedVariantIds = signal<Record<string, string>>({});
  readonly selectedAddonIds = signal<Record<string, string[]>>({});
  readonly expandedAddonGroups = signal<Record<string, boolean>>({});
  readonly item = computed(() => {
    this.menu.data();
    const id = this.routeParams().get('id');
    return id ? this.menu.getItem(id) ?? null : null;
  });

  constructor() {
    void this.menu.load().then(
      () => this.loading.set(false),
      error => {
        this.loading.set(false);
        this.loadError.set(
          error instanceof Error ? `Menu item could not be loaded: ${error.message}` : 'Menu item could not be loaded.'
        );
        console.error('Could not load menu item data:', error);
      }
    );
  }

  selectedVariantId(item: MenuItem): string {
    return this.selectedVariantIds()[item.catalogueId] ?? item.variants[0]?.variantId ?? '';
  }

  selectVariant(item: MenuItem, variantId: string): void {
    this.selectedVariantIds.update(current => ({ ...current, [item.catalogueId]: variantId }));
  }

  isSingleChoice(group: MenuModifierGroup): boolean {
    return /flavou?r/i.test(group.name);
  }

  isOptionSelected(item: MenuItem, optionId: string): boolean {
    return this.selectedAddonIds()[item.catalogueId]?.includes(optionId) ?? false;
  }

  isAddonGroupExpanded(group: MenuModifierGroup): boolean {
    return this.expandedAddonGroups()[group.id] ?? false;
  }

  toggleAddonGroup(group: MenuModifierGroup): void {
    this.expandedAddonGroups.update(current => ({
      ...current,
      [group.id]: !current[group.id]
    }));
  }

  addonSummary(item: MenuItem, group: MenuModifierGroup): string {
    const selected = group.options
      .filter(option => this.isOptionSelected(item, option.id))
      .map(option => option.name);
    if (!selected.length) return `${group.options.length} options available`;
    const visible = selected.slice(0, 2).join(', ');
    return selected.length > 2 ? `${visible} +${selected.length - 2} more` : visible;
  }

  toggleOption(item: MenuItem, group: MenuModifierGroup, optionId: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedAddonIds.update(current => {
      const selected = new Set(current[item.catalogueId] ?? []);
      if (this.isSingleChoice(group)) {
        for (const option of group.options) selected.delete(option.id);
      }
      if (checked) selected.add(optionId);
      else selected.delete(optionId);
      return { ...current, [item.catalogueId]: [...selected] };
    });
  }

  totalPrice(item: MenuItem): number {
    const variant = item.variants.find(
      itemVariant => itemVariant.variantId === this.selectedVariantId(item)
    );
    const selected = new Set(this.selectedAddonIds()[item.catalogueId] ?? []);
    const extrasPrice = this.menu.getAddOns(item)
      .flatMap(group => group.options)
      .filter(option => selected.has(option.id))
      .reduce((total, option) => total + option.price, 0);
    return (variant?.price ?? 0) + extrasPrice;
  }

  canAddToCart(item: MenuItem): boolean {
    return item.inStock !== false
      && item.variants.length > 0
      && this.menu.getAddOns(item)
        .filter(group => this.isSingleChoice(group))
        .every(group => group.options.some(option => this.isOptionSelected(item, option.id)));
  }

  addToCart(item: MenuItem): void {
    if (!this.canAddToCart(item)) return;

    const price = this.totalPrice(item);
    const product: Product = {
      id: Number(item.catalogueId.replace('db-', '')),
      name: item.name,
      category: item.category,
      subcategory: item.subcategory || undefined,
      price,
      oldPrice: price,
      rating: 0,
      reviews: 0,
      badge: 'Menu',
      veg: item.foodType.trim().toLowerCase() === 'veg',
      image: item.imageUrl,
      description: item.description
    };

    this.store.addToCart(product, { variant: this.optionSummary(item) });
  }

  /** Orders only this cake on WhatsApp, without going through the cart. */
  buyNow(item: MenuItem): void {
    if (!this.canAddToCart(item)) return;

    const variant = this.optionSummary(item);
    const price = this.totalPrice(item);
    const delivery = price >= 999 ? 0 : 79;
    const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;
    const message = [
      'Hello! I would like to order:',
      '',
      `${item.name} × 1`,
      variant ? `Options: ${variant}` : '',
      `Price: ${rupees(price)}`,
      `Delivery: ${delivery ? rupees(delivery) : 'Free'}`,
      `Total: ${rupees(price + delivery)}`,
      '',
      'Please confirm availability and delivery details.'
    ].join('\n');

    window.open(`https://wa.me/919131138005?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');

    // Record the enquiry in the background; a failure must not block the order.
    this.accountData.createOrderInquiry({
      kind: 'cart',
      customer_name: this.auth.user()?.name,
      details: {
        items: [{
          product_id: Number(item.catalogueId.replace('db-', '')),
          name: item.name,
          quantity: 1,
          variant,
          unit_price: price
        }],
        subtotal: price,
        delivery,
        total: price + delivery
      }
    }).catch(() => undefined);
  }

  private optionSummary(item: MenuItem): string {
    const variant = item.variants.find(
      itemVariant => itemVariant.variantId === this.selectedVariantId(item)
    );
    const selected = new Set(this.selectedAddonIds()[item.catalogueId] ?? []);
    const selectedOptions = this.menu.getAddOns(item)
      .flatMap(group => group.options
        .filter(option => selected.has(option.id))
        .map(option => `${group.name}: ${option.name}`));
    return [variant?.name, ...selectedOptions].filter(Boolean).join(' · ');
  }

  browseMenu(): void {
    void this.router.navigateByUrl('/menu');
  }
}
