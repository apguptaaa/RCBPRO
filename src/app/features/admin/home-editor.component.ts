import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { PhotoCropperComponent } from './photo-cropper.component';
import { FormsModule } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { AdminBanner, AdminCategory } from '../../core/data/admin-catalog.models';
import { HOME_SECTIONS, HomePromo, readLayout, readPromos } from '../../core/data/home-layout';
import { AdminDataService } from '../../core/services/admin-data.service';
import { ContentService } from '../../core/services/content.service';

/** Which photo is being cropped. */
type Target = { banner: AdminBanner } | { promo: number };

@Component({
  selector: 'app-home-editor',
  standalone: true,
  imports: [FormsModule, PhotoCropperComponent],
  template: `
    <div class="mt-3 grid items-start gap-3 xl:grid-cols-[minmax(0,1fr)_390px]">
      <div class="min-w-0 space-y-3">
        @if (message()) { <p class="rounded-xl bg-white p-3 text-sm font-bold text-cocoa" role="status">{{ message() }}</p> }

        <section class="rounded-2xl bg-white p-3">
          <h2 class="font-display text-lg font-bold text-espresso">Section order</h2>
          <p class="text-xs text-cocoa/70">Drag a row, or use the arrows. Then save.</p>
          @for (id of layout; track id) {
            <div draggable="true" (dragstart)="dragged = $index" (dragover)="$event.preventDefault()" (drop)="$event.preventDefault(); move(dragged, $index)"
              class="mt-2 flex cursor-grab items-center gap-2 rounded-xl bg-cream px-3 text-sm font-bold text-espresso">
              <span aria-hidden="true">☰</span><span class="flex-1">{{ names[id] }}</span>
              <button type="button" (click)="move($index, $index - 1)" [attr.aria-label]="'Move ' + names[id] + ' up'" class="h-10 w-10">↑</button>
              <button type="button" (click)="move($index, $index + 1)" [attr.aria-label]="'Move ' + names[id] + ' down'" class="h-10 w-10">↓</button>
            </div>
          }
        </section>

        <section class="rounded-2xl bg-white p-3">
          <h2 class="font-display text-lg font-bold text-espresso">Banners</h2>
          @for (b of banners(); track b.id) {
            <div class="mt-2 flex items-center gap-3">
              <img [src]="b.image" alt="" class="h-14 w-28 rounded-lg object-cover" />
              <span class="min-w-0 flex-1 truncate text-sm">{{ b.title }}</span>
              <label class="cursor-pointer text-xs font-bold text-cocoa">Change photo<input type="file" accept="image/*" class="sr-only" (change)="pick($event, { banner: b })" /></label>
              <button type="button" (click)="editBanner.emit(b)" class="min-h-10 text-xs font-bold text-cocoa">Edit text</button>
            </div>
          } @empty { <p class="mt-1 text-sm text-cocoa">No banners yet.</p> }
          <button type="button" (click)="addBanner.emit()" class="mt-2 min-h-10 text-sm font-bold text-cocoa">+ Add banner</button>
        </section>

        <section class="rounded-2xl bg-white p-3">
          <h2 class="font-display text-lg font-bold text-espresso">Home cards</h2>
          @for (card of promos; track card) {
            <div class="mt-2 grid gap-2 rounded-xl bg-cream p-3 sm:grid-cols-2">
              <input [(ngModel)]="card.title" aria-label="Card title" placeholder="Title" maxlength="30" class="admin-field" />
              <input [(ngModel)]="card.line" aria-label="Small line" placeholder="Small line" maxlength="30" class="admin-field" />
              <select [(ngModel)]="card.category" aria-label="Opens category" class="admin-field">
                @for (c of categories(); track c.id) { <option [value]="c.name">{{ c.name }}</option> }
              </select>
              <div class="flex items-center gap-3 text-xs font-bold text-cocoa">
                @if (card.image) { <img [src]="card.image" alt="" class="h-12 w-12 rounded-lg object-cover" /> }
                <label class="cursor-pointer">Choose photo<input type="file" accept="image/*" class="sr-only" (change)="pick($event, { promo: $index })" /></label>
                <button type="button" (click)="promos.splice($index, 1)" class="min-h-10 text-red-700">Remove</button>
              </div>
            </div>
          }
          <button type="button" (click)="addPromo()" class="mt-2 min-h-10 text-sm font-bold text-cocoa">+ Add card</button>
        </section>

        <div class="sticky bottom-3 z-30 rounded-2xl border border-cocoa/10 bg-white/95 p-2 pr-[4.75rem] shadow-soft backdrop-blur lg:pr-2">
          <button type="button" (click)="save()" [disabled]="busy()" class="min-h-12 w-full rounded-xl bg-cocoa text-sm font-bold text-cream transition hover:bg-espresso disabled:opacity-50">{{ busy() ? 'Saving…' : 'Save home page' }}</button>
        </div>
      </div>

      <section class="rounded-2xl bg-white p-2 xl:sticky xl:top-3">
        <button type="button" (click)="refresh()" class="min-h-10 text-xs font-bold text-cocoa">Refresh preview</button>
        <iframe [src]="previewUrl()" title="Home page preview" class="mx-auto block h-[75vh] w-full max-w-[390px] rounded-2xl border-4 border-espresso"></iframe>
      </section>
    </div>

    @if (cropping()) {
      <app-photo-cropper [image]="image" [ratio]="isBanner() ? 2.4 : 1" [maxWidth]="isBanner() ? 1600 : 600" [busy]="busy()"
        (cropped)="useCrop($event)" (cancelled)="cropping.set(false)" />
    }
  `
})
export class HomeEditorComponent implements OnInit {
  private readonly data = inject(AdminDataService);
  private readonly content = inject(ContentService);
  private readonly sanitizer = inject(DomSanitizer);

  readonly banners = input.required<AdminBanner[]>();
  readonly categories = input.required<AdminCategory[]>();
  readonly addBanner = output<void>();
  readonly editBanner = output<AdminBanner>();
  readonly changed = output<void>();

  readonly names = HOME_SECTIONS;
  readonly busy = signal(false);
  readonly message = signal('');
  readonly cropping = signal(false);
  readonly previewUrl = signal(this.url());
  layout: string[] = readLayout('');
  promos: HomePromo[] = [];
  dragged = 0;
  image = new Image();
  private target?: Target;

  async ngOnInit(): Promise<void> {
    this.busy.set(true);
    try {
      await this.content.load();
      this.layout = readLayout(this.content.t('home.layout'));
      this.promos = readPromos(this.content.t('home.promos'));
    } catch {
      this.message.set('The saved home page could not be loaded. Reload before saving.');
      return;
    }
    this.busy.set(false);
  }

  private url() {
    return this.sanitizer.bypassSecurityTrustResourceUrl(`/?preview=${Date.now()}`);
  }

  refresh(): void {
    this.previewUrl.set(this.url());
  }

  move(from: number, to: number): void {
    if (to < 0 || to >= this.layout.length) return;
    const next = [...this.layout];
    next.splice(to, 0, ...next.splice(from, 1));
    this.layout = next;
  }

  addPromo(): void {
    this.promos.push({ line: '', title: '', category: this.categories()[0]?.name ?? '', image: '' });
  }

  async save(): Promise<void> {
    const promos = JSON.stringify(this.promos);
    if (promos.length > 2000) {
      this.message.set('Too many home cards. Remove one and save again.');
      return;
    }
    this.busy.set(true);
    try {
      await this.content.save({ 'home.layout': this.layout.join(','), 'home.promos': promos });
      this.message.set('Home page saved.');
      this.refresh();
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'The home page could not be saved.');
    }
    this.busy.set(false);
  }

  pick(event: Event, target: Target): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    this.image = new Image();
    this.image.onload = () => {
      URL.revokeObjectURL(url);
      this.target = target;
      this.cropping.set(true);
    };
    this.image.onerror = () => this.message.set('This photo could not be opened. Choose a JPG, PNG or WebP.');
    this.image.src = url;
  }

  /** Banners are wide; home cards show a square photo. */
  isBanner(): boolean {
    return !!this.target && 'banner' in this.target;
  }

  async useCrop(file: File): Promise<void> {
    const target = this.target;
    if (!target) return;
    this.busy.set(true);
    try {
      const { url } = await this.data.uploadImage(file, 'banner' in target ? 'banner' : 'category');
      if ('banner' in target) {
        await this.data.saveBanner({ ...target.banner, image: url });
        this.changed.emit();
        this.message.set('Banner photo saved.');
        this.refresh();
      } else {
        this.promos[target.promo].image = url;
        this.message.set('Photo added. Press “Save home page”.');
      }
      this.cropping.set(false);
    } catch (error) {
      this.cropping.set(false);
      this.message.set(error instanceof Error ? error.message : 'The photo could not be saved.');
    }
    this.busy.set(false);
  }
}
