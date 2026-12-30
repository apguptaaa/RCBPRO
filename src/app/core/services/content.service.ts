import { Injectable, inject, signal } from '@angular/core';
import { ApiClientService } from './api-client.service';

/** Add a line here to make one more piece of text editable in the admin panel. */
export const CONTENT_FIELDS = [
  { key: 'home.badge', page: 'Home', label: 'Top badge', value: "Gwalior's fresh, eggless cake studio" },
  { key: 'home.title', page: 'Home', label: 'Headline', value: 'Every celebration' },
  { key: 'home.titleAccent', page: 'Home', label: 'Headline (highlighted part)', value: 'deserves a cake.' },
  { key: 'home.subtitle', page: 'Home', label: 'Intro text', value: 'Freshly made to order. 100% eggless. Made with love and delivered across Gwalior.' },
  { key: 'home.button', page: 'Home', label: 'Main button', value: 'Shop Now' },
  { key: 'home.location', page: 'Home', label: 'Delivery area', value: 'Gwalior only' }
];

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly api = inject(ApiClientService);
  private readonly saved = signal<Record<string, string>>({});

  constructor() {
    void this.load().catch(error => console.error('Could not load page text:', error));
  }

  t(key: string): string {
    return this.saved()[key] ?? CONTENT_FIELDS.find(field => field.key === key)?.value ?? '';
  }

  async load(): Promise<void> {
    this.saved.set(await this.api.get<Record<string, string>>('/content'));
  }

  async save(changes: Record<string, string>): Promise<void> {
    await this.api.put('/content', changes);
    await this.load();
  }
}
