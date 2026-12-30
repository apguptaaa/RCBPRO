import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CONTENT_FIELDS, ContentService } from '../../core/services/content.service';
import { ShimmerComponent } from '../../shared/shimmer.component';

@Component({
  selector: 'app-content-editor',
  standalone: true,
  imports: [FormsModule, ShimmerComponent],
  template: `
    @if (!ready() && !message()) { <app-shimmer /> }
    <section class="mt-5 rounded-2xl border border-cocoa/10 bg-white/70 p-4 shadow-soft sm:p-5">
      <h2 class="font-display text-xl font-bold text-espresso">Page text</h2>
      <p class="mt-1 text-xs text-cocoa/55">Clear a box and save to restore the original text.</p>

      <div class="mt-4 grid gap-4 lg:grid-cols-2">
        @for (field of fields; track field.key) {
          <label class="block text-sm font-bold text-cocoa">{{ field.page }} · {{ field.label }}
            <textarea [(ngModel)]="draft[field.key]" [name]="field.key" [disabled]="!ready()" rows="2" maxlength="2000"
              class="admin-field resize-y" style="font-size: 16px"></textarea>
          </label>
        }
      </div>

      <div class="sticky bottom-0 -mx-4 mt-4 border-t border-cocoa/10 bg-white p-4 pr-24 sm:-mx-5 lg:pr-5 lg:text-right">
        @if (message()) { <p class="mb-2 text-sm text-cocoa" role="status">{{ message() }}</p> }
        <button type="button" (click)="save()" [disabled]="!ready() || saving()"
          class="min-h-12 w-full rounded-xl bg-cocoa px-6 text-sm font-bold text-cream disabled:opacity-50 lg:w-auto">
          {{ saving() ? 'Saving…' : 'Save text' }}
        </button>
      </div>
    </section>
  `
})
export class ContentEditorComponent implements OnInit {
  private readonly content = inject(ContentService);
  readonly fields = CONTENT_FIELDS;
  readonly ready = signal(false);
  readonly saving = signal(false);
  readonly message = signal('');
  draft: Record<string, string> = {};

  async ngOnInit(): Promise<void> {
    try {
      await this.content.load();
      this.fill();
      this.ready.set(true);
    } catch {
      this.message.set('Could not load the text. Check that the backend is running.');
    }
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.message.set('');
    const changes = Object.fromEntries(
      Object.entries(this.draft).filter(([key, value]) => value !== this.content.t(key))
    );
    try {
      await this.content.save(changes);
      this.fill();
      this.message.set('Saved.');
    } catch (error) {
      this.message.set(error instanceof Error ? error.message : 'Could not save.');
    } finally {
      this.saving.set(false);
    }
  }

  private fill(): void {
    this.draft = Object.fromEntries(this.fields.map(field => [field.key, this.content.t(field.key)]));
  }
}
