import { Component, inject, output, signal } from '@angular/core';
import { AdminDataService, CatalogData } from '../../core/services/admin-data.service';
import { DEFAULT_FLAVOURS } from '../../core/data/catalog.data';

const COLUMNS = ['type', 'name', 'category', 'subcategory', 'price', 'old_price', 'description', 'image', 'link', 'unit_type', 'flavours', 'active'] as const;
type Column = typeof COLUMNS[number];
type Row = Record<Column, string> & { line: number };
/** Import order: parents must exist before their children. */
const TYPES = ['category', 'subcategory', 'product', 'addon', 'banner'];
const PLACEHOLDER = '/images/apcake.png';

const SAMPLE: Partial<Record<Column, string>>[] = [
  { type: 'category', name: 'Designer Cakes' },
  { type: 'subcategory', name: 'Photo Cakes', category: 'Designer Cakes' },
  { type: 'product', name: 'Chocolate Photo Cake', category: 'Designer Cakes', subcategory: 'Photo Cakes', price: '450', old_price: '500', description: 'Eggless chocolate cake with your photo', unit_type: 'weight', flavours: 'Chocolate|Vanilla' },
  { type: 'addon', name: 'Candles', price: '30' },
  { type: 'banner', name: 'New Year Offer', description: 'Fresh cakes for your party', link: '/cakes' }
];

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (source[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (char === '"') quoted = true;
    else if (char === ',') { row.push(cell); cell = ''; }
    else if (char === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (char !== '\r') cell += char;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const same = (a = '', b = '') => a.trim().toLowerCase() === b.trim().toLowerCase();

@Component({
  selector: 'app-catalog-import',
  standalone: true,
  template: `
    <section class="rounded-2xl bg-white p-3">
      <h2 class="font-display text-lg font-bold text-espresso">Import / Export</h2>
      <div class="mt-2 grid grid-cols-3 gap-2 text-xs font-bold">
        <button type="button" (click)="downloadSample()" class="min-h-11 rounded-xl border border-cocoa/20 text-cocoa">Sample file</button>
        <button type="button" (click)="exportAll()" [disabled]="busy()" class="min-h-11 rounded-xl border border-cocoa/20 text-cocoa">Export</button>
        <label class="grid min-h-11 cursor-pointer place-items-center rounded-xl bg-cocoa text-cream">Import
          <input type="file" accept=".csv,text/csv" class="sr-only" [disabled]="busy()" (change)="choose($event)" />
        </label>
      </div>
      @if (rows().length && !busy()) {
        <button type="button" (click)="start()" class="mt-2 min-h-11 w-full rounded-xl bg-caramel text-sm font-bold text-white">Start import ({{ rows().length }} rows)</button>
      }
      @if (message()) { <p class="mt-2 whitespace-pre-line text-xs text-cocoa" role="status">{{ message() }}</p> }
    </section>
  `
})
export class CatalogImportComponent {
  private readonly data = inject(AdminDataService);
  readonly done = output<void>();
  readonly rows = signal<Row[]>([]);
  readonly busy = signal(false);
  readonly message = signal('');

  downloadSample(): void {
    this.download('menu-sample.csv', SAMPLE);
  }

  async exportAll(): Promise<void> {
    this.busy.set(true);
    try {
      const c = await this.data.getAdminCatalog();
      const parent = (id: string) => c.categories.find(item => item.id === id)?.name ?? '';
      const yes = (active?: boolean) => active === false ? 'no' : 'yes';
      this.download('menu-export.csv', [
        ...c.categories.map(x => ({ type: 'category', name: x.name, image: x.image, active: yes(x.active) })),
        ...c.subcategories.map(x => ({ type: 'subcategory', name: x.name, category: parent(x.categoryId), image: x.image ?? '', active: yes(x.active) })),
        ...c.products.map(x => ({ type: 'product', name: x.name, category: x.category, subcategory: x.subcategory ?? '', price: String(x.price), old_price: String(x.old_price ?? 0), description: x.description, image: x.image, unit_type: x.unit_type ?? 'weight', flavours: (x.flavours ?? []).join('|'), active: yes(x.active) })),
        ...c.addons.map(x => ({ type: 'addon', name: x.name, price: String(x.price), description: x.description ?? '', image: x.image ?? '', active: yes(x.active) })),
        ...c.banners.map(x => ({ type: 'banner', name: x.title, description: x.subtitle ?? '', image: x.image, link: x.link ?? '/', active: yes(x.active) }))
      ]);
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Export failed.');
    } finally {
      this.busy.set(false);
    }
  }

  async choose(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.rows.set([]);
    const [header = [], ...lines] = parseCsv(await file.text());
    const names = header.map(name => name.trim().toLowerCase());
    if (!names.includes('type') || !names.includes('name')) {
      this.message.set('This file has no "type" and "name" columns. Use the sample file.');
      return;
    }
    const rows = lines.map((cells, index) => {
      const row = { line: index + 2 } as Row;
      for (const column of COLUMNS) {
        row[column] = (cells[names.indexOf(column)] ?? '').trim().replace(/^'(?=[=+\-@])/, '');
      }
      row.type = row.type.toLowerCase();
      return row;
    }).filter(row => row.type || row.name);

    const errors = rows.flatMap(row => {
      const bad = (text: string) => [`Row ${row.line}: ${text}`];
      if (!TYPES.includes(row.type)) return bad(`unknown type "${row.type}"`);
      if (!row.name) return bad('name is missing');
      if ((row.type === 'subcategory' || row.type === 'product') && !row.category) return bad('category is missing');
      if ([row.price, row.old_price].some(value => value && !(Number(value) >= 0))) return bad('price must be a number');
      if ((row.type === 'product' || row.type === 'addon') && !row.price) return bad('price is missing');
      return [];
    });
    if (errors.length) {
      this.message.set(errors.slice(0, 8).join('\n'));
      return;
    }
    this.rows.set(rows.sort((a, b) => TYPES.indexOf(a.type) - TYPES.indexOf(b.type)));
    this.message.set('Items with the same name are updated. New ones are added. Nothing is deleted.');
  }

  async start(): Promise<void> {
    this.busy.set(true);
    const failed: string[] = [];
    let saved = 0;
    try {
      let catalog = await this.data.getAdminCatalog();
      for (const [index, row] of this.rows().entries()) {
        this.message.set(`Importing ${index + 1} of ${this.rows().length}…`);
        try {
          await this.saveRow(row, catalog);
          saved++;
          catalog = await this.data.getAdminCatalog();
        } catch (error) {
          failed.push(`Row ${row.line} (${row.name}): ${error instanceof Error ? error.message : 'not saved'}`);
        }
      }
      this.message.set([`${saved} rows saved, ${failed.length} failed.`, ...failed.slice(0, 8)].join('\n'));
      this.rows.set([]);
      this.done.emit();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      this.busy.set(false);
    }
  }

  /** Blank cells keep the current value of an existing item. */
  private async saveRow(row: Row, c: CatalogData): Promise<void> {
    const active = (current = true) => row.active ? !same(row.active, 'no') : current;
    if (row.type === 'category') {
      const old = c.categories.find(x => same(x.name, row.name));
      await this.data.saveCategory({ ...old, name: row.name, image: row.image || old?.image || PLACEHOLDER, active: active(old?.active) });
      return;
    }
    if (row.type === 'addon') {
      const old = c.addons.find(x => same(x.name, row.name));
      await this.data.saveAddon({ ...old, name: row.name, price: Number(row.price), description: row.description || old?.description || '', image: row.image || old?.image || '', product_id: old?.product_id ?? null, active: active(old?.active) });
      return;
    }
    if (row.type === 'banner') {
      const old = c.banners.find(x => same(x.title, row.name));
      await this.data.saveBanner({ ...old, title: row.name, subtitle: row.description || old?.subtitle || '', image: row.image || old?.image || PLACEHOLDER, link: row.link || old?.link || '/', active: active(old?.active) });
      return;
    }
    const category = c.categories.find(x => same(x.name, row.category));
    if (!category) throw new Error(`category "${row.category}" not found`);
    if (row.type === 'subcategory') {
      const old = c.subcategories.find(x => x.categoryId === category.id && same(x.name, row.name));
      await this.data.saveSubcategory({ ...old, categoryId: category.id, name: row.name, image: row.image || old?.image || '', active: active(old?.active) });
      return;
    }
    const old = c.products.find(x => same(x.name, row.name) && same(x.category, category.name));
    const flavours = row.flavours.split('|').map(x => x.trim()).filter(Boolean);
    const oldPrice = Number(row.old_price || old?.old_price || 0);
    await this.data.saveProduct({
      ...old,
      name: row.name,
      category: category.name,
      subcategory: row.subcategory || old?.subcategory || '',
      price: Number(row.price),
      old_price: oldPrice,
      oldPrice,
      rating: old?.rating ?? 5,
      reviews: old?.reviews ?? 0,
      badge: old?.badge ?? '',
      veg: old?.veg ?? true,
      image: row.image || old?.image || PLACEHOLDER,
      description: row.description || old?.description || '',
      flavours: flavours.length ? flavours : old?.flavours?.length ? old.flavours : [...DEFAULT_FLAVOURS],
      unit_type: row.unit_type === 'count' ? 'count' : row.unit_type ? 'weight' : old?.unit_type ?? 'weight',
      active: active(old?.active)
    });
  }

  private download(filename: string, rows: Partial<Record<Column, string>>[]): void {
    const cell = (value = '') => `"${(/^[=+\-@]/.test(value) ? "'" + value : value).replace(/"/g, '""')}"`;
    const csv = [COLUMNS.join(','), ...rows.map(row => COLUMNS.map(column => cell(row[column])).join(','))].join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}
