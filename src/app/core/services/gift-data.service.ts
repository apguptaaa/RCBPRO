import { Injectable, inject } from '@angular/core';
import { AdminGift, GiftDraft, PublicGift, SpinResult } from '../data/gift.models';
import { ApiClientService } from './api-client.service';

@Injectable({ providedIn: 'root' })
export class GiftDataService {
  private readonly api = inject(ApiClientService);

  getPublicGifts(): Promise<PublicGift[]> {
    return this.api.get<PublicGift[]>('/gifts');
  }

  spin(phone: string): Promise<SpinResult> {
    return this.api.post<SpinResult>('/gifts/spin', { phone });
  }

  getAdminGifts(): Promise<AdminGift[]> {
    return this.api.get<AdminGift[]>('/admin/gifts');
  }

  saveGift(draft: GiftDraft): Promise<AdminGift> {
    const body = { label: draft.label, productId: draft.productId, weight: draft.weight, active: draft.active };
    return draft.id
      ? this.api.put<AdminGift>(`/admin/gifts/${encodeURIComponent(draft.id)}`, body)
      : this.api.post<AdminGift>('/admin/gifts', body);
  }

  deleteGift(id: string): Promise<void> {
    return this.api.delete(`/admin/gifts/${encodeURIComponent(id)}`);
  }
}
