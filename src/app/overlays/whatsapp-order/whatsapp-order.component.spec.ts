import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { StoreService } from '../../core/services/store.service';
import { AccountDataService } from '../../core/services/account-data.service';
import { WhatsAppOrderComponent } from './whatsapp-order.component';

describe('WhatsAppOrderComponent', () => {
  it('lists project products grouped by their categories', async () => {
    const store = {
      products: signal([
        { id: 1, name: 'Classic Vanilla Cake', category: 'Simple Cakes' },
        { id: 2, name: 'Chocolate Cake', category: 'Simple Cakes' },
        { id: 3, name: 'Dinosaur Cake', category: 'Theme Cakes' }
      ]),
      whatsappOpen: signal(true)
    };
    await TestBed.configureTestingModule({
      imports: [WhatsAppOrderComponent],
      providers: [
        { provide: StoreService, useValue: store },
        { provide: AccountDataService, useValue: { createOrderInquiry: vi.fn() } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(WhatsAppOrderComponent);
    fixture.detectChanges();

    const select = (fixture.nativeElement as HTMLElement).querySelector<HTMLSelectElement>('select[name="productId"]');
    expect(select?.querySelectorAll('optgroup')).toHaveLength(2);
    expect(select?.querySelector('optgroup[label="Simple Cakes"]')?.textContent).toContain('Classic Vanilla Cake');
    expect(select?.querySelector('optgroup[label="Simple Cakes"]')?.textContent).toContain('Chocolate Cake');
    expect(select?.querySelector('optgroup[label="Theme Cakes"]')?.textContent).toContain('Dinosaur Cake');

    fixture.destroy();
  });
});
