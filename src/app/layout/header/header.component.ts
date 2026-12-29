import { Component, HostListener, inject, input, signal } from '@angular/core';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { StoreService } from '../../core/services/store.service';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import {
  LucideArrowLeft,
  LucideMenu,
  LucidePhone,
  LucideSearch,
  LucideUserRound,
  LucideHeart,
  LucideShoppingBag
} from '@lucide/angular';
import { MenuService } from '../../core/services/menu.service';
import { CakeSearchService } from '../../core/services/cake-search.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    LucideArrowLeft,
    LucideMenu,
    LucidePhone,
    LucideSearch,
    LucideUserRound,
    LucideHeart,
    LucideShoppingBag,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './header.component.html',
  styles: [`
    .delivery-road {
      display: block;
      width: 2.75rem;
      overflow: hidden;
      border-bottom: 2px dashed #a86f45;
      font-size: 1.4rem;
      line-height: 1.6rem;
    }
    /* The emoji faces left, so flip it to drive to the right. */
    .delivery-scooter { display: inline-block; animation: ride 2s linear infinite; }
    @keyframes ride {
      from { transform: translateX(-1.75rem) scaleX(-1); }
      to { transform: translateX(2.75rem) scaleX(-1); }
    }
  `]
})
export class HeaderComponent {
  readonly store = inject(StoreService);
  readonly adminAuth = inject(AdminAuthService);
  readonly christmasSeason = input(false);
  readonly newYearSeason = input(false);
  private readonly menu = inject(MenuService);
  private readonly cakeSearch = inject(CakeSearchService);

  /** `category` must match a category name in the menu; it fills the dropdown. */
  readonly categoryLinks: { label: string; path: string[]; category?: string }[] = [
    { label: 'All cakes', path: ['/cakes'] },
    { label: 'Bento cakes', path: ['/cakes', 'Bento Cake'], category: 'Bento Cake' },
    { label: 'Designer', path: ['/cakes', 'Designer Cake'], category: 'Designer Cake' },
    { label: 'Anniversary', path: ['/cakes', 'Anniversary Cake'], category: 'Anniversary Cake' },
    { label: 'Theme cakes', path: ['/cakes', 'Theme Cakes'], category: 'Theme Cakes' },
    { label: 'Cupcakes', path: ['/cakes', 'Cupcakes'], category: 'Cupcakes' },
    { label: 'Best sellers', path: ['/best-sellers'] },
    { label: 'Occasions', path: ['/occasions'] },
    { label: 'Customize', path: ['/customize'] }
  ];

  constructor() {
    void this.loadMenu();
  }

  itemsIn(category: string) {
    return this.menu.data().items.filter(item => item.category === category).slice(0, 8);
  }

  search(query: string): void {
    void this.cakeSearch.open(query);
  }

  /** Removes focus so the dropdown closes after a click. */
  blur(event: Event): void {
    (event.currentTarget as HTMLElement).blur();
  }

  private async loadMenu(): Promise<void> {
    try {
      await this.menu.load();
    } catch (error) {
      console.error('Could not load the menu for the header:', error);
    }
  }
  readonly accountMenuOpen = signal(false);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  /** The back arrow shows on every page except the home page. */
  readonly showBack = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split(/[?#]/)[0] !== '/')
    ),
    { initialValue: false }
  );

  goBack(): void {
    // navigationId is 1 when this page was opened directly, so there is no in-app page to return to.
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) {
      this.location.back();
    } else {
      void this.router.navigateByUrl('/');
    }
  }

  @HostListener('document:click')
  closeAccountMenu(): void {
    this.accountMenuOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeAccountMenu();
  }

  toggleAccountMenu(event: Event): void {
    event.stopPropagation();
    this.accountMenuOpen.update(open => !open);
  }

  signOut(): void {
    this.closeAccountMenu();
    void this.adminAuth.signOut();
  }

  openLogin(): void {
    this.accountMenuOpen.set(false);
    void this.router.navigateByUrl('/login');
  }

  navigateToFavorites(): void {
    void this.router.navigateByUrl('/favorites');
  }
}
