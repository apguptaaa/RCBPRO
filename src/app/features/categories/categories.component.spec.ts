import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { MenuData } from '../../core/models/menu.model';
import { MenuService } from '../../core/services/menu.service';
import { provideRouter } from '@angular/router';
import { CategoriesComponent } from './categories.component';

const menu: MenuData = {
  categories: [
    { id: 'special-hampers', name: 'Special Hampers', subcategories: [] },
    ...Array.from({ length: 6 }, (_, index) => ({
      id: `category-${index}`,
      name: `Category ${index + 1}`,
      subcategories: []
    }))
  ],
  items: [{
    catalogueId: 'item-1',
    name: 'Chocolate hamper',
    category: 'Special Hampers',
    subcategory: '',
    description: '',
    imageUrl: '/images/hamper.jpg',
    taxPercent: 5,
    gstType: 'Goods',
    foodType: 'Veg',
    variants: [{ variantId: 'variant-1', name: 'Box', price: 250 }],
    modifierGroupIds: []
  }],
  modifierGroups: []
};

describe('CategoriesComponent', () => {
  it('shows imported categories and filters the menu by category id', async () => {
    const activeCategory = signal('All');
    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [provideRouter([{ path: '**', children: [] }]), {
        provide: MenuService,
        useValue: { data: signal(menu), activeCategory }
      }]
    }).compileComponents();
    const fixture = TestBed.createComponent(CategoriesComponent);
    fixture.detectChanges();

    const image = (fixture.nativeElement as HTMLElement).querySelector('img');
    expect(image?.getAttribute('src')).toBe('/images/hamper.jpg');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Special Hampers');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('img')).toHaveLength(6);

    fixture.nativeElement.querySelectorAll('button')[1].click();
    expect(activeCategory()).toBe('special-hampers');

    fixture.nativeElement.querySelector('button')?.click();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('img')).toHaveLength(7);
  });
});
