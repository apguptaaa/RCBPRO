import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { MenuData } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';
import { StoreService } from '../../core/services/store.service';
import { MenuItemDetailComponent } from './menu-item-detail.component';

const menu: MenuData = {
  categories: [{ id: 'cakes', name: 'Cakes', subcategories: [] }],
  items: [{
    catalogueId: 'item-1',
    name: 'Vanilla cake',
    category: 'Cakes',
    subcategory: 'Classic',
    description: 'Freshly baked vanilla cake.',
    imageUrl: '/images/menu-placeholder.svg',
    taxPercent: 5,
    gstType: 'Goods',
    foodType: 'Veg',
    variants: [
      { variantId: 'small', name: 'Small', price: 250 },
      { variantId: 'large', name: 'Large', price: 400 }
    ],
    modifierGroupIds: ['flavours', 'extras']
  }],
  modifierGroups: [
    {
      id: 'flavours',
      name: 'Choose Your Flavour',
      options: [
        { id: 'vanilla', name: 'Vanilla', price: 0 },
        { id: 'chocolate', name: 'Chocolate', price: 10 }
      ]
    },
    {
      id: 'extras',
      name: 'Extras',
      options: [{ id: 'candle', name: 'Candle', price: 20 }]
    }
  ]
};

describe('MenuItemDetailComponent', () => {
  it('shows menu choices and adds the selected variant and add-ons at the correct price', async () => {
    const data = signal(menu);
    const addToCart = vi.fn();
    const menuService = {
      data,
      load: async () => undefined,
      getItem: (id: string) => data().items.find(item => item.catalogueId === id),
      getAddOns: (item: MenuData['items'][number]) =>
        data().modifierGroups.filter(group => item.modifierGroupIds.includes(group.id))
    };
    const paramMap = convertToParamMap({ id: 'item-1' });
    await TestBed.configureTestingModule({
      imports: [MenuItemDetailComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap }, paramMap: of(paramMap) }
        },
        { provide: MenuService, useValue: menuService },
        { provide: StoreService, useValue: { addToCart } }
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(MenuItemDetailComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Weight / serving size');
    const addonToggle = [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')]
      .find(button => button.textContent?.includes('Extras'));
    expect(addonToggle?.getAttribute('aria-expanded')).toBe('false');
    addonToggle?.click();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('input[type="checkbox"]')).not.toBeNull();

    const component = fixture.componentInstance;
    const item = menu.items[0];
    expect(component.canAddToCart(item)).toBe(false);

    component.selectVariant(item, 'large');
    const selectOption = (groupIndex: number, optionId: string): void => {
      const event = new Event('change');
      Object.defineProperty(event, 'target', { value: { checked: true } });
      component.toggleOption(item, menu.modifierGroups[groupIndex], optionId, event);
    };
    selectOption(0, 'chocolate');
    selectOption(1, 'candle');
    fixture.detectChanges();

    expect(component.totalPrice(item)).toBe(430);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('₹430');
    expect(component.canAddToCart(item)).toBe(true);

    component.addToCart(item);

    expect(addToCart).toHaveBeenCalledWith(
      expect.objectContaining({ name: item.name, price: 430 }),
      { variant: 'Large · Choose Your Flavour: Chocolate · Extras: Candle' }
    );
  });
});
