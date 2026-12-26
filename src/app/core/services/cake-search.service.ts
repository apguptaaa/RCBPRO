import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MenuService, matchesQuery } from './menu.service';

@Injectable({ providedIn: 'root' })
export class CakeSearchService {
  private readonly menu = inject(MenuService);
  private readonly router = inject(Router);

  /** Opens the cake itself for an exact or single match, otherwise the filtered menu. */
  async open(rawQuery: string): Promise<void> {
    const query = rawQuery.trim();
    if (!query) {
      await this.router.navigateByUrl('/menu');
      return;
    }

    try {
      await this.menu.load();
      const matches = this.menu.data().items.filter(item => matchesQuery(item, query));
      const exact = matches.find(item => item.name.toLowerCase() === query.toLowerCase());
      const cake = exact ?? (matches.length === 1 ? matches[0] : undefined);
      if (cake) {
        await this.router.navigate(['/menu', cake.catalogueId]);
        return;
      }
    } catch (error) {
      // The menu page shows the load error and offers a retry.
      console.error('Could not search the menu:', error);
    }
    await this.router.navigate(['/menu'], { queryParams: { q: query } });
  }
}
