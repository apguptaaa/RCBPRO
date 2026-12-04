import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { Router } from '@angular/router';
import { vi } from 'vitest';
import { MenuData } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';
import { ShopComponent } from './shop.component';

const menu: MenuData = {
  categories: [{ id: 'cakes', name: 'Cakes', subcategories: [] }],
  items: Array.from({ length: 7 }, (_, index) => ({
    catalogueId: `item-${index + 1}`,
    name: `Vanilla cake ${index + 1}`,
    category: 'Cakes',
    subcategory: '',
    description: 'A freshly baked cake.',
    imageUrl: '/images/menu-placeholder.svg',
    taxPercent: 5,
    gstType: 'Goods',
    foodType: 'Veg',
    variants: [{ variantId: `small-${index + 1}`, name: 'Small', price: 250 }],
    modifierGroupIds: []
  })),
  modifierGroups: []
};

describe('ShopComponent', () => {
  it('navigates to the full menu item detail page when a card is clicked', async () => {
    const data = signal(menu);
    const navigate = vi.fn(async () => true);
    const navigateByUrl = vi.fn(async () => true);
    const menuService = {
      data,
      activeCategory: signal('All'),
      load: async () => undefined,
      getItemsByCategory: (categoryId?: string) => categoryId === 'All'
        ? data().items
        : data().items.filter(item => item.category === data().categories.find(category => category.id === categoryId)?.name)
    };
    await TestBed.configureTestingModule({
      imports: [ShopComponent],
      providers: [
        { provide: MenuService, useValue: menuService },
        { provide: Router, useValue: { navigate, navigateByUrl } }
      ]
    }).compileComponents();
    const fixture = TestBed.createComponent(ShopComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    fixture.componentRef.setInput('preview', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('article')).toHaveLength(6);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Show all 7 items');

    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')]
      .find(button => button.textContent?.includes('Show all 7 items'))
      ?.click();
    expect(navigateByUrl).toHaveBeenCalledWith('/menu');

    (fixture.nativeElement as HTMLElement).querySelector('article')?.dispatchEvent(new Event('click'));

    expect(navigate).toHaveBeenCalledWith(['/menu', 'item-1']);
  });
});
