import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { MenuData } from '../models/menu.model';
import { MenuService } from './menu.service';

const menu: MenuData = {
  categories: [{ id: 'cakes', name: 'Cakes', subcategories: [{ id: 'cakes:classic', name: 'Classic' }] }],
  items: [{
    catalogueId: 'item-1',
    name: 'Vanilla cake',
    category: 'Cakes',
    subcategory: 'Classic',
    description: '',
    imageUrl: '/images/menu-placeholder.svg',
    taxPercent: 5,
    gstType: 'Goods',
    foodType: 'Veg',
    variants: [{ variantId: 'variant-1', name: 'Small', price: 250 }],
    modifierGroupIds: ['group-1']
  }],
  modifierGroups: [{
    id: 'group-1',
    name: 'Extras',
    options: [{ id: 'option-1', name: 'Candle', price: 20 }]
  }]
};

describe('MenuService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), MenuService]
    });
  });

  it('loads the normalized menu and exposes categories, items, and add-ons', async () => {
    const service = TestBed.inject(MenuService);
    const http = TestBed.inject(HttpTestingController);
    const loading = service.load();

    http.expectOne('/menu.json').flush(menu);
    await loading;

    expect(service.getCategories()).toEqual(menu.categories);
    expect(service.getItemsByCategory('cakes')).toEqual(menu.items);
    expect(service.getItem('item-1')).toEqual(menu.items[0]);
    expect(service.getAddOns(menu.items[0])).toEqual(menu.modifierGroups);
    http.verify();
  });

  it('returns all items when no category filter is given', () => {
    const service = TestBed.inject(MenuService);
    service.data.set(menu);
    expect(service.getItemsByCategory()).toEqual(menu.items);
    expect(service.getItemsByCategory('missing')).toEqual([]);
  });
});
