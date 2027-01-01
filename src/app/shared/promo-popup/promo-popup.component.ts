import { Component, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { LucideX } from '@lucide/angular';
import type { PromoReward } from '../../core/models/promo.model';
import { ApiClientService } from '../../core/services/api-client.service';
import { StoreService } from '../../core/services/store.service';

const SESSION_KEY = 'rcb_promo_v2';
const CLAIM_SESSION_KEY = 'rcb_promo_reward_v1';
const DELAY_MS    = 10_000; // show after 10 seconds
const PHONE_SAVE_ERROR = 'We could not save your phone number. Please try again.';

export interface WheelSlice {
  label: string;
  code: string;
  color: string;
  emoji: string;
}

const SLICES: WheelSlice[] = [
  { label: '50% OFF',         code: 'SWEET50',   color: '#3a241b', emoji: '🎂' },
  { label: 'Free Cupcakes',   code: 'CUPCAKE',   color: '#a86f45', emoji: '🧁' },
  { label: '20% OFF',         code: 'SAVE20',    color: '#697360', emoji: '🎁' },
  { label: '30% OFF',         code: 'CAKE30',    color: '#3a241b', emoji: '🍰' },
  { label: 'Free Chocolate',  code: 'CHOCO',     color: '#a86f45', emoji: '🍫' },
  { label: '10% OFF',         code: 'SWEET10',   color: '#697360', emoji: '🎉' },
];

function isSavedPhone(value: unknown): value is { phone: string } {
  return typeof value === 'object' && value !== null &&
    'phone' in value && typeof value.phone === 'string' &&
    /^\d{10}$/.test(value.phone);
}

function isPromoReward(value: unknown): value is PromoReward {
  return typeof value === 'object' && value !== null &&
    'phone' in value && typeof value.phone === 'string' &&
    /^\d{10}$/.test(value.phone) &&
    'offer' in value && typeof value.offer === 'string';
}

@Component({
  selector: 'app-promo-popup',
  standalone: true,
  imports: [LucideX],
  templateUrl: './promo-popup.component.html',
  styles: [`
    .promo-backdrop {
      animation: promoIn .35s ease both;
    }
    .promo-card {
      animation: promoSlide .42s cubic-bezier(.22,.9,.36,1) both;
    }
    @keyframes promoIn {
      from { opacity: 0; }
      to   { opacity: 1; }
    }
    @keyframes promoSlide {
      from { opacity: 0; transform: translateY(40px) scale(.95); }
      to   { opacity: 1; transform: translateY(0) scale(1); }
    }

    .wheel-container {
      position: relative;
      width: 220px;
      height: 220px;
      margin: 0 auto;
    }

    .wheel-canvas {
      border-radius: 50%;
      box-shadow: 0 8px 32px rgba(58,36,27,.35);
      border: 6px solid #fff;
    }

    .wheel-pointer {
      position: absolute;
      top: -18px;
      left: 50%;
      transform: translateX(-50%);
      font-size: 2rem;
      filter: drop-shadow(0 2px 4px rgba(58,36,27,.4));
      z-index: 10;
    }

    .wheel-spin-btn {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: white;
      border: 3px solid #3a241b;
      font-size: 0.7rem;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: .08em;
      color: #3a241b;
      cursor: pointer;
      z-index: 10;
      transition: transform .2s ease;
    }

    .wheel-spin-btn:hover:not(:disabled) {
      transform: translate(-50%, -50%) scale(1.08);
    }

    .wheel-spin-btn:disabled {
      cursor: not-allowed;
      opacity: .7;
    }
  `]
})
export class PromoPopupComponent implements OnInit, OnDestroy {
  readonly visible   = signal(false);
  readonly spinning  = signal(false);
  readonly won       = signal<WheelSlice | null>(null);
  readonly phone     = signal('');
  readonly name      = signal('');
  readonly loading   = signal(false);
  readonly phoneSaved = signal(false);
  readonly error     = signal('');
  readonly claimError = signal('');
  readonly rotation  = signal(0);

  readonly slices = SLICES;
  readonly phoneValid = computed(() => this.phone().trim().length === 10);
  readonly nameValid = computed(() => this.name().trim().length >= 2);
  readonly canSpin = computed(() => this.nameValid() && this.phoneValid());
  readonly store = inject(StoreService);
  private readonly api = inject(ApiClientService);
  private timer?: ReturnType<typeof setTimeout>;
  private canvas?: HTMLCanvasElement;

  ngOnInit(): void {
    if (this.restoreClaim()) return;
    if (sessionStorage.getItem(SESSION_KEY)) return;
    this.timer = setTimeout(() => {
      this.visible.set(true);
      sessionStorage.setItem(SESSION_KEY, '1');
      // Draw wheel after view renders
      setTimeout(() => this.drawWheel(0), 50);
    }, DELAY_MS);
  }

  ngOnDestroy(): void {
    clearTimeout(this.timer);
  }

  close(): void {
    this.visible.set(false);
  }

  private restoreClaim(): boolean {
    const stored = sessionStorage.getItem(CLAIM_SESSION_KEY);
    if (!stored) return false;

    try {
      const claim: unknown = JSON.parse(stored);
      if (!isPromoReward(claim)) {
        throw new Error('Invalid saved promotion.');
      }
      const slice = SLICES.find(item => item.code === claim.offer);
      if (!slice) {
        sessionStorage.removeItem(CLAIM_SESSION_KEY);
        return false;
      }

      this.won.set(slice);
      this.phone.set(claim.phone);
      this.name.set(claim.name ?? '');
      sessionStorage.setItem(CLAIM_SESSION_KEY, JSON.stringify({ name: claim.name, phone: claim.phone, offer: slice.code }));
      this.visible.set(true);
      return true;
    } catch {
      sessionStorage.removeItem(CLAIM_SESSION_KEY);
      return false;
    }
  }

  drawWheel(currentRotation: number): void {
    const canvas = document.getElementById('promo-wheel') as HTMLCanvasElement | null;
    if (!canvas) return;
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const center = size / 2;
    const radius = center - 4;
    const sliceAngle = (2 * Math.PI) / SLICES.length;

    ctx.clearRect(0, 0, size, size);

    SLICES.forEach((slice, i) => {
      const startAngle = currentRotation + i * sliceAngle;
      const endAngle   = startAngle + sliceAngle;

      // Slice
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fffaf3';
      ctx.font = 'bold 11px DM Sans, sans-serif';
      ctx.fillText(slice.label, radius - 10, 4);
      ctx.font = '14px serif';
      ctx.fillText(slice.emoji, radius - 72, 5);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(center, center, 28, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.strokeStyle = '#3a241b';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  spin(): void {
    if (this.spinning() || this.won() || !this.canSpin()) return;
    this.spinning.set(true);

    // Pick a random winner
    const winnerIndex = Math.floor(Math.random() * SLICES.length);
    const sliceAngle  = (2 * Math.PI) / SLICES.length;

    // Calculate rotation so winner lands at top (pointer at -π/2)
    const extraSpins    = 5; // full rotations for drama
    const targetAngle   = -(winnerIndex * sliceAngle + sliceAngle / 2) - Math.PI / 2;
    const totalRotation = extraSpins * 2 * Math.PI + targetAngle;

    const duration   = 4000;
    const startTime  = performance.now();
    const startAngle = this.rotation();

    const ease = (t: number) => 1 - Math.pow(1 - t, 4); // ease-out quart

    const animate = (now: number) => {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current  = startAngle + totalRotation * ease(progress);

      this.rotation.set(current);
      this.drawWheel(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.spinning.set(false);
        this.won.set(SLICES[winnerIndex]);
        void this.claim();
      }
    };

    requestAnimationFrame(animate);
  }

  onNameInput(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value.replace(/\s{2,}/g, ' ').slice(0, 60));
    this.error.set('');
  }

  onPhoneInput(event: Event): void {
    const raw = (event.target as HTMLInputElement).value.replace(/\D/g, '');
    this.phone.set(raw);
    this.error.set('');
  }

  async claim(): Promise<void> {
    if (this.loading()) return;
    const ph = this.phone().trim();
    if (!ph || ph.length < 10) {
      this.error.set('Please enter a valid 10-digit mobile number.');
      return;
    }
    const offer = this.won()?.code;
    if (!offer) return;
    const localReward: PromoReward = { name: this.name().trim() || undefined, phone: ph, offer };

    this.loading.set(true);
    this.phoneSaved.set(false);
    this.claimError.set('');
    try {
      sessionStorage.setItem(CLAIM_SESSION_KEY, JSON.stringify(localReward));
      const response = await this.api.post<{ phone: string }>('/promo/claim', { name: this.name().trim() || undefined, phone: ph });
      if (!isSavedPhone(response) || response.phone !== ph) {
        throw new Error('The bakery could not save your phone number. Please try again.');
      }
      this.phoneSaved.set(true);
    } catch (error) {
      console.error('Could not save promo phone number:', error);
      this.claimError.set(PHONE_SAVE_ERROR);
    } finally {
      this.loading.set(false);
    }
  }

  orderWithPromo(): void {
    this.close();
    this.store.whatsappOpen.set(true);
  }
}
