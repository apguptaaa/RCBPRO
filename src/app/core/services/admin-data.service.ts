import { Injectable, inject } from '@angular/core';
import {
  AdminAddon, AdminBanner, AdminCategory, AdminProduct, AdminSubcategory,
  AddonDraft, BannerDraft, CategoryDraft, ProductDraft, SubcategoryDraft
} from '../data/admin-catalog.models';
import { ApiClientService } from './api-client.service';
import { TrashEntry, TrashEntityType } from '../data/trash.models';
import {
  IMAGE_MAX_DIMENSIONS,
  ImageUploadTarget,
  optimizeImageForUpload
} from '../utils/image-optimizer';

export interface UploadedImageResult {
  url: string;
  originalBytes: number;
  optimizedBytes: number;
  format: string;
}

export interface CatalogData {
  products: AdminProduct[];
  categories: AdminCategory[];
  subcategories: AdminSubcategory[];
  addons: AdminAddon[];
  banners: AdminBanner[];
}

@Injectable({ providedIn: 'root' })
export class AdminDataService {
  private readonly api = inject(ApiClientService);

  getPublicCatalog(): Promise<CatalogData> {
    return this.api.get<CatalogData>('/catalog');
  }

  getAdminCatalog(): Promise<CatalogData> {
    return this.api.get<CatalogData>('/admin/catalog');
  }

  getTrash(): Promise<TrashEntry[]> {
    return this.api.get<TrashEntry[]>('/admin/trash');
  }

  restoreTrashItem(type: TrashEntityType, entityId: string): Promise<void> {
    return this.api.post<void>(`/admin/trash/${type}/${encodeURIComponent(entityId)}/restore`, {});
  }

  permanentlyDeleteTrashItem(type: TrashEntityType, entityId: string): Promise<void> {
    return this.api.delete(`/admin/trash/${type}/${encodeURIComponent(entityId)}`);
  }

  saveProduct(draft: ProductDraft): Promise<AdminProduct> {
    return draft.id
      ? this.api.put<AdminProduct>(`/admin/products/${draft.id}`, draft)
      : this.api.post<AdminProduct>('/admin/products', draft);
  }

  deleteProduct(id: number): Promise<void> {
    return this.api.delete(`/admin/products/${id}`);
  }

  saveCategory(draft: CategoryDraft): Promise<AdminCategory> {
    return draft.id
      ? this.api.put<AdminCategory>(`/admin/categories/${encodeURIComponent(draft.id)}`, draft)
      : this.api.post<AdminCategory>('/admin/categories', draft);
  }

  deleteCategory(id: string): Promise<void> {
    return this.api.delete(`/admin/categories/${encodeURIComponent(id)}`);
  }

  saveSubcategory(draft: SubcategoryDraft): Promise<AdminSubcategory> {
    return draft.id
      ? this.api.put<AdminSubcategory>(`/admin/subcategories/${encodeURIComponent(draft.id)}`, draft)
      : this.api.post<AdminSubcategory>('/admin/subcategories', draft);
  }

  deleteSubcategory(id: string): Promise<void> {
    return this.api.delete(`/admin/subcategories/${encodeURIComponent(id)}`);
  }

  saveAddon(draft: AddonDraft): Promise<AdminAddon> {
    return draft.id
      ? this.api.put<AdminAddon>(`/admin/addons/${encodeURIComponent(draft.id)}`, draft)
      : this.api.post<AdminAddon>('/admin/addons', draft);
  }

  deleteAddon(id: string): Promise<void> {
    return this.api.delete(`/admin/addons/${encodeURIComponent(id)}`);
  }

  saveBanner(draft: BannerDraft): Promise<AdminBanner> {
    return draft.id
      ? this.api.put<AdminBanner>(`/admin/banners/${encodeURIComponent(draft.id)}`, draft)
      : this.api.post<AdminBanner>('/admin/banners', draft);
  }

  deleteBanner(id: string): Promise<void> {
    return this.api.delete(`/admin/banners/${encodeURIComponent(id)}`);
  }

  async uploadImage(file: File, target: ImageUploadTarget = 'product'): Promise<UploadedImageResult> {
    const optimized = await optimizeImageForUpload(file, {
      maxDimension: IMAGE_MAX_DIMENSIONS[target]
    });
    if (optimized.file.size > 5 * 1024 * 1024) {
      throw new Error('Optimized image must be 5 MB or smaller.');
    }

    const formData = new FormData();
    formData.append('image', optimized.file);
    const response = await this.api.postFormData<{
      url: string;
      publicId: string;
      format: string;
      bytes: number;
    }>('/admin/uploads/image', formData);

    return {
      url: response.url,
      originalBytes: optimized.originalBytes,
      optimizedBytes: Math.min(optimized.optimizedBytes, response.bytes || optimized.optimizedBytes),
      format: response.format || optimized.format
    };
  }
}
