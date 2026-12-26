import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter, Router } from '@angular/router';
import { App, isChristmasSeason, isSantaSeason, isNewYear2027Season } from './app';
import { routes } from './app.routes';
import { StoreService } from './core/services/store.service';
import { AdminAuthService } from './core/services/admin-auth.service';
import { AdminDataService } from './core/services/admin-data.service';
import { ApiClientService } from './core/services/api-client.service';
import { MenuData } from './core/models/menu.model';
import { MenuService } from './core/services/menu.service';
import { CATEGORY_DATA, PRODUCTS } from './core/data/catalog.data';
import { vi } from 'vitest';

describe('App', () => {
  let apiMock: {
    getToken: ReturnType<typeof vi.fn>;
    setToken: ReturnType<typeof vi.fn>;
    clearToken: ReturnType<typeof vi.fn>;
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    sessionStorage.clear();
    const importedMenu: MenuData = {
      categories: [{ id: 'simple-cakes', name: 'Simple Cakes', subcategories: [] }],
      items: [{
        catalogueId: 'menu-1001',
        name: 'Imported Chocolate Cake',
        category: 'Simple Cakes',
        subcategory: 'Chocolate',
        description: 'Imported menu item for route test.',
        imageUrl: '/images/menu-placeholder.svg',
        taxPercent: 5,
        gstType: 'Goods',
        foodType: 'Veg',
        variants: [{ variantId: 'variant-1001', name: '500 g', price: 799 }],
        modifierGroupIds: []
      }],
      modifierGroups: []
    };
    const menuData = signal(importedMenu);
    const catalog = {
      products: PRODUCTS.map(product => ({ ...product, old_price: product.oldPrice, active: true })),
      categories: CATEGORY_DATA.map((category, index) => ({
        id: `category-${index}`,
        ...category,
        active: true
      })),
      subcategories: [],
      addons: [],
      banners: []
    };
    apiMock = {
      getToken: vi.fn(() => sessionStorage.getItem('crumb-bloom-access-token')),
      setToken: vi.fn((token: string) => sessionStorage.setItem('crumb-bloom-access-token', token)),
      clearToken: vi.fn(() => sessionStorage.removeItem('crumb-bloom-access-token')),
      get: vi.fn(async (path: string) => {
        if (path === '/reviews') return [];
        if (path === '/account/cart') return { items: [] };
        if (path === '/account/favorites') return { product_ids: [] };
        if (path === '/admin/custom-orders' || path === '/order-inquiries') return [];
        return catalog;
      }),
      post: vi.fn(async (_path: string, body: unknown) => {
        const credentials = body as { email?: string; name?: string };
        const role = credentials.email?.startsWith('admin') ? 'super_admin' : 'customer';
        return {
          token: 'test-token',
          user: { id: 'test-user', email: credentials.email ?? '', name: credentials.name ?? '', role }
        };
      }),
      put: vi.fn(async (_path: string, body: unknown) => body),
      delete: vi.fn(async () => undefined)
    };
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        { provide: ApiClientService, useValue: apiMock },
        {
          provide: MenuService,
          useValue: {
            data: menuData,
            activeCategory: signal('All'),
            load: vi.fn(async () => undefined),
            getCategories: vi.fn(() => menuData().categories),
            getItemsByCategory: vi.fn((categoryId?: string) => {
              if (!categoryId || categoryId === 'All') return menuData().items;
              const category = menuData().categories.find(
                item => item.id === categoryId || item.name === categoryId
              );
              return category
                ? menuData().items.filter(item => item.category === category.name)
                : [];
            }),
            getItem: vi.fn((id: string) => menuData().items.find(item => item.catalogueId === id)),
            getAddOns: vi.fn((item: MenuData['items'][number]) =>
              menuData().modifierGroups.filter(group => item.modifierGroupIds.includes(group.id))
            )
          }
        }
      ]
    }).compileComponents();
  });

  it('should render the home route', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('h1')?.textContent?.replace(/\s+/g, ' ')).toContain('Every celebration deserves a cake.');
    expect(root.querySelector('a[href="#shop"]')?.textContent).toContain('Shop Now');
    expect([...root.querySelectorAll('a[href="/customize"]')].some(link => link.textContent?.includes('Customize Your Cake'))).toBe(true);
    expect([...root.querySelectorAll('button')].some(button => button.textContent?.includes('Order on WhatsApp'))).toBe(true);
    expect(root.textContent).not.toContain('15% off');
    const googleReviews = root.querySelector('[aria-label="Google rating and customer reviews"]')!;
    expect(googleReviews.querySelector('.google-review-count')?.textContent?.trim()).toBe('174');
    expect(googleReviews.querySelector('.review-layout')?.classList.contains('flex-col')).toBe(true);
    expect(googleReviews.querySelectorAll('.customer-review-card')).toHaveLength(3);
    expect(googleReviews.querySelectorAll('[aria-label^="Show customer review "]')).toHaveLength(9);
    expect(googleReviews.querySelector('[aria-label="Review carousel controls"]')).not.toBeNull();
    expect(googleReviews.querySelector('.review-track')?.classList.contains('lg:grid-cols-3')).toBe(true);
    expect(googleReviews.querySelector('.review-viewport')?.classList.contains('h-[15rem]')).toBe(true);
    expect(googleReviews.querySelector('.review-track')?.classList.contains('review-slide-from-right')).toBe(true);
    expect(googleReviews.querySelectorAll('.review-center-card')).toHaveLength(1);
    const visibleReviewCards = [...googleReviews.querySelectorAll('.customer-review-card')];
    expect(visibleReviewCards[0].textContent).toContain('Kratika Parashar');
    expect(visibleReviewCards[1].textContent).toContain('Krishna Kushwah');
    expect(visibleReviewCards[2].textContent).toContain('Suraj Tiwari');
    expect(googleReviews.textContent).not.toContain('8 / 9');
    expect(googleReviews.querySelector('.review-center-card button')).toBeNull();
    expect(googleReviews.textContent).not.toContain('Fictional demo content');
    expect(googleReviews.textContent).not.toContain('Read the original Google reviews');
    expect([...googleReviews.querySelectorAll('a')].some(link => link.textContent?.trim() === 'Read Google reviews')).toBe(true);
    expect(root.querySelector('footer a[href="mailto:guptaap783@gmail.com"]')?.textContent?.trim())
      .toBe('guptaap783@gmail.com');
    expect(apiMock.get).not.toHaveBeenCalledWith('/reviews');
    googleReviews.querySelector<HTMLButtonElement>('[aria-label="Next customer review"]')?.click();
    fixture.detectChanges();
    expect(googleReviews.querySelector('.review-center-card')?.textContent).toContain('Suraj Tiwari');
    expect(googleReviews.querySelector('.review-track')?.classList.contains('review-slide-from-right')).toBe(true);
    googleReviews.querySelector<HTMLButtonElement>('[aria-label="Previous customer review"]')?.click();
    fixture.detectChanges();
    expect(googleReviews.querySelector('.review-track')?.classList.contains('review-slide-from-left')).toBe(true);
    googleReviews.querySelector<HTMLButtonElement>('[aria-label="Show customer review 9"]')?.click();
    fixture.detectChanges();
    expect(googleReviews.querySelector('.review-center-card')?.textContent).toContain('Kratika Parashar');
    expect(googleReviews.querySelector('.review-center-card span[aria-hidden="true"]')?.textContent?.trim()).toBe('K');
    googleReviews.querySelector<HTMLButtonElement>('[aria-label="Next customer review"]')?.click();
    fixture.detectChanges();
    expect(googleReviews.querySelector('.review-center-card')?.textContent).toContain('Krishna Kushwah');
    googleReviews.querySelector<HTMLButtonElement>('[aria-label="Show customer review 4"]')?.click();
    fixture.detectChanges();
    const showMore = googleReviews.querySelector<HTMLButtonElement>('.review-center-card button');
    expect(showMore?.textContent?.trim()).toBe('See more');
    expect(showMore?.getAttribute('aria-expanded')).toBe('false');
    showMore?.click();
    fixture.detectChanges();
    const showLess = googleReviews.querySelector<HTMLButtonElement>('.review-center-card button');
    expect(showLess?.textContent?.trim()).toBe('See less');
    expect(showLess?.getAttribute('aria-expanded')).toBe('true');
    const newsletter = root.querySelector('app-newsletter')!;
    const location = root.querySelector('app-store-location')!;
    expect(newsletter.compareDocumentPosition(location) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('should render the app without a startup loader', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('app-loader')).toBeNull();
    expect(root.querySelector('.min-h-screen')).not.toBeNull();
    expect(root.querySelector('.christmas-snow') !== null).toBe(isChristmasSeason(new Date()));
    expect(root.querySelector('.christmas-sleigh-art') !== null).toBe(isSantaSeason(new Date()));
    expect(root.querySelector('.christmas-logo-hat') !== null).toBe(isSantaSeason(new Date()));
  });

  it('shows Christmas effects from December 1 through January 29 inclusive', () => {
    expect(isChristmasSeason(new Date(2026, 10, 30))).toBe(false);
    expect(isChristmasSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isChristmasSeason(new Date(2026, 11, 31))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 1))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 29))).toBe(true);
    expect(isChristmasSeason(new Date(2027, 0, 30))).toBe(false);
  });

  it('shows Santa from December 1 through December 26 inclusive', () => {
    expect(isSantaSeason(new Date(2026, 11, 1))).toBe(true);
    expect(isSantaSeason(new Date(2026, 11, 26))).toBe(true);
    expect(isSantaSeason(new Date(2026, 11, 27))).toBe(false);
  });

  it('shows the New Year greeting from December 26 through January 30 inclusive', () => {
    expect(isNewYear2027Season(new Date(2026, 11, 25))).toBe(false);
    expect(isNewYear2027Season(new Date(2026, 11, 26))).toBe(true);
    expect(isNewYear2027Season(new Date(2027, 0, 30))).toBe(true);
    expect(isNewYear2027Season(new Date(2027, 0, 31))).toBe(false);
  });

  it('should show the free-delivery offer below the marquee', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('.promo-title')?.textContent).toContain('Free delivery on orders ₹999+');
    expect(root.querySelector('.promo-description')?.textContent).toContain('₹999 or more');
    expect(root.textContent).not.toContain('Diwali');
    const banner = root.querySelector('.promo-banner')!;
    const hero = root.querySelector('app-hero')!;
    const marquee = root.querySelector('app-marquee')!;
    const shop = root.querySelector('app-shop')!;
    expect(hero.compareDocumentPosition(banner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(marquee.compareDocumentPosition(banner) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(banner.compareDocumentPosition(shop) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    expect(root.querySelector('.bakery-texture')).toBeNull();
  });

  it('should render a cake detail route without a hash URL', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(`/products/${PRODUCTS[0].id}`);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(router.url).toBe(`/products/${PRODUCTS[0].id}`);
    const pageText = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(pageText).toContain(PRODUCTS[0].name);
    expect(pageText).toContain('Similar cakes');
    expect(pageText).toContain('Product description');
    expect(pageText).toContain('Ratings & reviews');
    expect(pageText).toContain('Questions & answers');
  });

  it('should show imported menu items in Our Sweet Collection', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl(`/cakes/${encodeURIComponent(CATEGORY_DATA[0].name)}`);
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise(resolve => setTimeout(resolve, 0));
    fixture.detectChanges();
    const pageText = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(pageText).toContain(CATEGORY_DATA[0].name);
    expect(pageText).toContain('Our Sweet Collection');
    expect(pageText).toContain('Imported Chocolate Cake');
  });

  it('should keep static cakes and merge API catalog products', async () => {
    const store = TestBed.inject(StoreService);
    const liveProduct = {
      ...PRODUCTS[0],
      id: 900,
      name: 'Live catalog cake',
      category: 'API Exclusive Cakes',
      old_price: PRODUCTS[0].oldPrice,
      active: true
    };
    apiMock.get.mockResolvedValue({
      products: [liveProduct],
      categories: CATEGORY_DATA.map((category, index) => ({
        id: `category-${index}`,
        ...category,
        active: true
      })),
      subcategories: [],
      addons: [],
      banners: []
    });

    await store.refreshCatalog();

    for (const category of CATEGORY_DATA) {
      const expectedCount = PRODUCTS.filter(product => product.category === category.name).length;
      expect(store.products().filter(product => product.category === category.name)).toHaveLength(expectedCount);
    }
    expect(store.products().some(product => product.id === liveProduct.id)).toBe(true);
  });

  it('should keep static cakes available when the catalog API is offline', async () => {
    const store = TestBed.inject(StoreService);
    apiMock.get.mockRejectedValue(new Error('Catalog offline'));

    await store.refreshCatalog();

    for (const category of CATEGORY_DATA) {
      const expectedCount = PRODUCTS.filter(product => product.category === category.name).length;
      expect(store.products().filter(product => product.category === category.name)).toHaveLength(expectedCount);
    }
    expect(store.categories().map(category => category.name)).toEqual(CATEGORY_DATA.map(category => category.name));
  });

  it('should show cupcake counts instead of cake weights', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/products/-5');
    fixture.detectChanges();
    await fixture.whenStable();

    const pageText = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(pageText).toContain('Cupcake quantity');
    expect(pageText).toContain('12 cupcakes');
    expect(pageText).not.toContain('500 g');
  });

  it('should open the bill when a product is added to the cart', () => {
    const store = TestBed.inject(StoreService);
    store.addToCart(PRODUCTS[0]);
    expect(store.cartOpen()).toBe(true);
    expect(store.cartCount()).toBe(1);
  });

  it('should increase quantity instead of adding a duplicate cart line', () => {
    const store = TestBed.inject(StoreService);
    store.addToCart(PRODUCTS[0]);
    store.addToCart(PRODUCTS[0]);

    expect(store.cart()).toHaveLength(1);
    expect(store.cart()[0].quantity).toBe(2);
    expect(store.cartCount()).toBe(1);
  });

  it('should keep separate cart lines for different product options', () => {
    const store = TestBed.inject(StoreService);
    store.addToCart(PRODUCTS[0], { variant: '500 g' });
    store.addToCart(PRODUCTS[0], { variant: '1 kg' });

    expect(store.cart()).toHaveLength(2);
    expect(store.cartCount()).toBe(2);
  });

  it('should remove only the selected product option from the cart', () => {
    const store = TestBed.inject(StoreService);
    store.addToCart(PRODUCTS[0], { variant: '500 g' });
    store.addToCart(PRODUCTS[0], { variant: '1 kg' });

    store.removeFromCart(PRODUCTS[0].id, '500 g');

    expect(store.cart()).toHaveLength(1);
    expect(store.cart()[0].variant).toBe('1 kg');
  });

  it('should open the WhatsApp enquiry form from the floating button', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[aria-label="Ask us on WhatsApp"]').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeTruthy();
  });

  it('should show saved cakes on the favourites route', async () => {
    const store = TestBed.inject(StoreService);
    store.toggleWishlist(PRODUCTS[0].id);
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/favorites');
    fixture.detectChanges();
    await fixture.whenStable();
    const pageText = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(pageText).toContain('Your favourites');
    expect(pageText).toContain(PRODUCTS[0].name);
  });

  it('should show the scroll-to-top button after scrolling down', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Scroll to top"]')).toBeNull();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 500 });
    window.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[aria-label="Scroll to top"]')).toBeTruthy();
  });

  it('should open the welcome panel from the account icon and navigate to login', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('[aria-label="Account"]').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Account welcome"]')).toBeTruthy();

    fixture.nativeElement.querySelector('[aria-label="Account welcome"] button').click();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/login');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Welcome to Royal Cake Bakery');
  });

  it('should redirect unauthenticated visitors away from the admin dashboard', async () => {
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/admin');
    expect(router.url).toBe('/login');
  });

  it('should grant administrator access from the API role', async () => {
    const auth = TestBed.inject(AdminAuthService);
    const error = await auth.signIn('admin@example.com', 'secure-password');
    expect(error).toBeNull();
    expect(await auth.hasAdminAccess()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/admin');
    await auth.signOut();
  });

  it('should show an active Admin panel navbar item only after admin login', async () => {
    const auth = TestBed.inject(AdminAuthService);
    await auth.signIn('admin@example.com', 'secure-password');

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const adminLink = [...(fixture.nativeElement as HTMLElement).querySelectorAll('a')]
      .find(link => link.textContent?.trim() === 'Admin panel');
    expect(adminLink).toBeTruthy();
    expect(adminLink?.getAttribute('aria-current')).toBe('page');
    await auth.signOut();
  });

  it('should not grant admin access or show an admin menu to a customer', async () => {
    const auth = TestBed.inject(AdminAuthService);
    await auth.signIn('customer@example.com', 'secure-password');
    expect(auth.role()).toBe('customer');
    expect(await auth.hasAdminAccess()).toBe(false);

    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Admin panel');
  });

  it('should send catalog updates to the backend API', async () => {
    const data = TestBed.inject(AdminDataService);
    const product = {
      name: 'Demo test cake',
      category: 'Test Cakes',
      price: 500,
      old_price: 600,
      oldPrice: 600,
      rating: 5,
      reviews: 0,
      badge: '',
      veg: true,
      image: 'https://example.com/cake.jpg',
      description: 'A test cake',
      flavours: ['Vanilla'],
      unit_type: 'weight' as const,
      active: true
    };
    await data.saveProduct(product);
    expect(apiMock.post).toHaveBeenCalledWith('/admin/products', product);
  });

  it('should load server categories for the storefront category strip', async () => {
    const data = TestBed.inject(AdminDataService);
    const store = TestBed.inject(StoreService);

    expect(store.categories().map(item => item.name)).toEqual(CATEGORY_DATA.map(item => item.name));

    await data.getPublicCatalog();
    await store.refreshCatalog();
    expect(store.categories().map(item => item.name))
      .toContain('Simple Cakes');
    expect(store.categories().map(item => item.name))
      .not.toContain('Chocolate Drip Cakes');
  });
});
