import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { LucideMessageCircle, LucideX } from '@lucide/angular';
import { StoreService } from '../../core/services/store.service';
import { AccountDataService } from '../../core/services/account-data.service';
import type { Product } from '../../core/models/product.model';
import type { PromoReward } from '../../core/models/promo.model';

@Component({
  selector: 'app-whatsapp-order',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, LucideMessageCircle, LucideX],
  templateUrl: './whatsapp-order.component.html'
})
export class WhatsAppOrderComponent {
  readonly store = inject(StoreService);
  private readonly accountData = inject(AccountDataService);
  readonly products = this.store.products;
  readonly productGroups = computed(() => {
    const groupedProducts = new Map<string, Product[]>();
    for (const product of this.products()) {
      const category = product.category.trim() || 'Other cakes';
      const products = groupedProducts.get(category) ?? [];
      products.push(product);
      groupedProducts.set(category, products);
    }
    return Array.from(groupedProducts, ([category, products]) => ({ category, products }));
  });
  readonly promoClaim = signal<PromoReward | null>(null);
  readonly weights = ['500 g', '1 kg', '1.5 kg', '2 kg', '3 kg', '4 kg'];
  readonly cupcakeCounts = [6, 12, 24];
  readonly designs = ['As shown in the photo', 'Heart shape', 'Custom design'];

  customerName = '';
  productId = '';
  weight = '500 g';
  cupcakeCount = 6;
  design = this.designs[0];
  designDetails = '';
  cakeMessage = '';
  pincode = '';
  deliveryDate = '';
  query = '';

  constructor() {
    effect(() => {
      if (!this.store.whatsappOpen()) return;
      this.promoClaim.set(this.readPromoClaim());
    });
  }

  selectedProduct() {
    return this.products().find(product => product.id === Number(this.productId)) ?? null;
  }

  close(): void {
    this.store.whatsappOpen.set(false);
  }

  openWhatsApp(): void {
    const product = this.selectedProduct();
    const size = product?.unit_type === 'count' ? `${this.cupcakeCount} cupcakes` : this.weight;
    const sizeLabel = product?.unit_type === 'count' ? 'Cupcake count' : 'Weight';
    const details = [
      `Name: ${this.customerName.trim()}`,
      `Cake: ${product?.name ?? 'Please help me choose a cake'}`,
      `${sizeLabel}: ${size}`,
      `Design: ${this.design}`,
      this.designDetails.trim() ? `Design details: ${this.designDetails.trim()}` : '',
      this.cakeMessage.trim() ? `Message on cake: ${this.cakeMessage.trim()}` : '',
      this.pincode.trim() ? `Delivery pincode: ${this.pincode.trim()}` : '',
      this.deliveryDate ? `Needed on: ${this.deliveryDate}` : '',
      this.query.trim() ? `Query: ${this.query.trim()}` : ''
    ].filter(Boolean);

    const inquiry = {
      kind: 'enquiry',
      customer_name: this.customerName.trim(),
      details: {
        product_id: product?.id ?? null,
        weight: size,
        design: this.design,
        design_details: this.designDetails.trim() || undefined,
        cake_message: this.cakeMessage.trim() || undefined,
        pincode: this.pincode.trim(),
        needed_on: this.deliveryDate,
        query: this.query.trim() || undefined
      }
    } as const;
    const promoClaim = this.promoClaim();

    const message = this.whatsAppMessage(details, promoClaim ?? undefined);
    window.open(this.whatsAppUrl(message), '_blank', 'noopener,noreferrer');
    this.close();
    this.accountData.createOrderInquiry(inquiry).catch(() => { /* Existing enquiry logging stays non-blocking. */ });
  }

  private readPromoClaim(): PromoReward | null {
    const stored = sessionStorage.getItem('rcb_promo_reward_v1');
    if (!stored) return null;

    try {
      const value: unknown = JSON.parse(stored);
      if (
        typeof value === 'object' && value !== null &&
        'phone' in value && typeof value.phone === 'string' &&
        'offer' in value && typeof value.offer === 'string'
      ) {
        return {
          phone: value.phone,
          offer: value.offer
        };
      }
    } catch {
      sessionStorage.removeItem('rcb_promo_reward_v1');
    }
    return null;
  }

  private whatsAppMessage(details: string[], promoClaim?: { offer: string }): string {
    const promoDetails = promoClaim ? [
      `Spin & Win code: ${promoClaim.offer}`
    ] : [];

    return [
      'Hello! I have a cake enquiry/order:',
      '',
      ...details,
      ...promoDetails,
      '',
      'Please confirm availability, final price and delivery details.'
    ].join('\n');
  }

  private whatsAppUrl(message: string): string {
    return `https://wa.me/919131138005?text=${encodeURIComponent(message)}`;
  }
}
