import { NgTemplateOutlet } from '@angular/common';
import { Component, HostListener, OnDestroy, signal } from '@angular/core';
import {
  LucideCheck,
  LucideClock3,
  LucideHeart,
  LucideShoppingBag,
  LucideTruck,
  LucideX
} from '@lucide/angular';

const WHATSAPP = 'https://wa.me/919131138005';

interface Faq {
  icon: 'egg' | 'truck' | 'rupee' | 'design' | 'bag' | 'clock';
  question: string;
  answer: string;
}

interface ChatMessage {
  from: 'user' | 'bot';
  text: string;
}

@Component({
  selector: 'app-cake-helper',
  standalone: true,
  imports: [NgTemplateOutlet, LucideCheck, LucideClock3, LucideHeart, LucideShoppingBag, LucideTruck, LucideX],
  template: `
    <!-- Our own cake-and-sparkle mark -->
    <ng-template #mark>
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 38V28a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v10" />
        <path d="M8 38h32" />
        <path d="M11 30c2.6 3 5.8 3 8.7 0 2.7 3 5.9 3 8.6 0 2.9 3 6.1 3 8.7 0" />
        <path d="M24 24v-7" />
        <path class="flame" fill="currentColor" d="M24 7c3 3.4 2.6 6.4 0 6.4S21 10.4 24 7z" />
        <path class="spark one" fill="currentColor" stroke="none" d="M38 8l1.4 4 4 1.4-4 1.4-1.4 4-1.4-4-4-1.4 4-1.4z" />
        <path class="spark two" fill="currentColor" stroke="none" d="M10 12l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z" />
      </svg>
    </ng-template>

    @if (open()) {
      <section class="panel" role="dialog" aria-label="Cake helper chat">
        <header>
          <span class="orb small"><ng-container [ngTemplateOutlet]="mark" /></span>
          <div class="title">
            <strong>Cake Helper</strong>
            <small>Quick answers, then WhatsApp</small>
          </div>
          <button type="button" class="close" aria-label="Close chat" (click)="open.set(false)"><svg lucideX [size]="20"></svg></button>
        </header>

        <div class="body" #body aria-live="polite">
          <p class="bot">Hi! Pick a question, or type your own and we will reply on WhatsApp.</p>
          @for (message of messages(); track $index) {
            <p [class]="message.from">{{ message.text }}</p>
          }
          @if (typing()) {
            <p class="bot typing" aria-label="Typing"><span></span><span></span><span></span></p>
          } @else if (lastQuestion()) {
            <a class="wa" [href]="whatsappLink(lastQuestion())" target="_blank" rel="noopener noreferrer">
              Continue on WhatsApp →
            </a>
          }
          <div class="faqs">
            @for (faq of faqs; track faq.question) {
              <button type="button" (click)="ask(faq, body)" [style.animation-delay.ms]="$index * 70">
                <span class="chip" aria-hidden="true">
                  @switch (faq.icon) {
                    @case ('egg') { <svg lucideCheck [size]="16"></svg> }
                    @case ('truck') { <svg lucideTruck [size]="16"></svg> }
                    @case ('rupee') { <b>₹</b> }
                    @case ('design') { <svg lucideHeart [size]="16"></svg> }
                    @case ('bag') { <svg lucideShoppingBag [size]="16"></svg> }
                    @default { <svg lucideClock3 [size]="16"></svg> }
                  }
                </span>
                <span>{{ faq.question }}</span>
              </button>
            }
          </div>
        </div>

        <form (submit)="$event.preventDefault(); send(input)">
          <input #input type="text" maxlength="500" placeholder="Type your message..." aria-label="Your message" />
          <button type="submit" class="send" aria-label="Send on WhatsApp">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4z" />
            </svg>
          </button>
        </form>
      </section>
    }

    @if (!open()) {
      <span class="hint" aria-hidden="true">Need help?</span>
    }

    <button
      type="button"
      class="launcher orb"
      [attr.aria-expanded]="open()"
      aria-label="Open cake helper chat"
      (click)="open.set(!open())">
      <ng-container [ngTemplateOutlet]="mark" />
    </button>
  `,
  styles: [`
    .launcher {
      position: fixed;
      right: 1rem;
      bottom: calc(var(--fab-base) + 3.75rem + env(safe-area-inset-bottom));
      z-index: 44;
      cursor: pointer;
      animation: bob 3s ease-in-out infinite;
    }
    /* Dark medallion with a gold rim, a passing shine and soft pulse rings */
    .orb {
      display: grid;
      flex-shrink: 0;
      place-items: center;
      width: 3rem;
      height: 3rem;
      color: #ffd98a;
      background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, .28) 50%, transparent 60%) 150% 0 / 250% 100%,
        radial-gradient(circle at 30% 25%, #75402a, #24150f 70%);
      border: 2px solid #f2b84b;
      border-radius: 50%;
      box-shadow: 0 10px 25px rgba(36, 21, 15, .4), inset 0 0 12px rgba(255, 217, 138, .25);
    }
    .orb svg { width: 68%; height: 68%; }
    .launcher::before,
    .launcher::after {
      content: '';
      position: absolute;
      inset: -2px;
      border: 2px solid #f2b84b;
      border-radius: 50%;
      pointer-events: none;
      animation: pulse 2.4s ease-out infinite;
    }
    .launcher::after { animation-delay: 1.2s; }
    .launcher { animation: bob 3.2s ease-in-out infinite, shine 3.5s ease-in-out infinite; }
    .launcher:hover { transform: scale(1.08); }
    .orb.small { position: relative; width: 2.75rem; height: 2.75rem; }
    .flame { transform-origin: 24px 13px; animation: flicker .7s ease-in-out infinite alternate; }
    .spark { transform-box: fill-box; transform-origin: center; animation: twinkle 1.8s ease-in-out infinite; }
    .spark.two { animation-delay: .9s; }

    .hint {
      position: fixed;
      right: 4.75rem;
      bottom: calc(var(--fab-base) + 4.3rem + env(safe-area-inset-bottom));
      z-index: 44;
      padding: .4rem .75rem;
      font-size: .75rem;
      font-weight: 800;
      color: #3a241b;
      background: #fff9f0;
      border: 1px solid #f2b84b;
      border-radius: 999px;
      box-shadow: 0 6px 16px rgba(36, 21, 15, .2);
      pointer-events: none;
      animation: hint 7s ease 1.5s both;
    }

    .panel {
      position: fixed;
      right: .75rem;
      bottom: calc(5rem + env(safe-area-inset-bottom));
      z-index: 55;
      display: flex;
      flex-direction: column;
      width: min(22rem, calc(100vw - 1.5rem));
      height: min(32rem, calc(100dvh - 7rem));
      overflow: hidden;
      color: #3a241b;
      background: #fff9f0;
      border: 1px solid #e5d3bd;
      border-radius: 1.25rem;
      box-shadow: 0 20px 50px rgba(36, 21, 15, .35);
      animation: rise .3s ease-out both;
    }
    header {
      display: flex;
      align-items: center;
      gap: .75rem;
      padding: .75rem 1rem;
      color: #fff9f0;
      background: #3a241b;
    }
    .title { display: flex; flex: 1; flex-direction: column; line-height: 1.3; }
    .title small { opacity: .7; font-size: .7rem; }
    .close { display: grid; place-items: center; cursor: pointer; }
    .body { flex: 1; overflow-y: auto; padding: 1rem; font-size: .85rem; }
    .body p { width: fit-content; max-width: 85%; margin: 0 0 .6rem; padding: .55rem .8rem; border-radius: 1rem; }
    .body p.bot { background: #f1e6d7; }
    .body p.user { margin-left: auto; color: #fff9f0; background: #a86f45; }
    .wa {
      display: inline-block;
      margin-bottom: .75rem;
      padding: .55rem .9rem;
      font-weight: 800;
      color: #fff;
      background: #1f9d55;
      border-radius: 999px;
    }
    .faqs button {
      display: flex;
      width: 100%;
      gap: .6rem;
      margin-bottom: .4rem;
      padding: .6rem .75rem;
      text-align: left;
      background: #fff;
      border: 1px solid #e5d3bd;
      border-radius: .75rem;
      cursor: pointer;
      animation: slide .35s ease-out both;
      transition: transform .2s, border-color .2s, box-shadow .2s;
    }
    .faqs button:hover { border-color: #a86f45; transform: translateX(.25rem); box-shadow: 0 6px 14px rgba(58, 36, 27, .12); }
    .chip { display: grid; flex-shrink: 0; place-items: center; width: 1.75rem; height: 1.75rem; color: #a86f45; background: #f1e6d7; border-radius: 50%; }
    .typing { display: flex; gap: .3rem; }
    .typing span { width: .4rem; height: .4rem; background: #a86f45; border-radius: 50%; animation: dot .9s ease-in-out infinite; }
    .typing span:nth-child(2) { animation-delay: .15s; }
    .typing span:nth-child(3) { animation-delay: .3s; }
    form { display: flex; gap: .5rem; padding: .6rem; border-top: 1px solid #e5d3bd; }
    form input { flex: 1; min-width: 0; padding: .6rem .8rem; font-size: 1rem; background: #fff; border: 1px solid #e5d3bd; border-radius: 999px; }
    form .send { display: grid; flex-shrink: 0; place-items: center; width: 2.75rem; color: #fff; background: #1f9d55; border-radius: 50%; cursor: pointer; }

    @media (min-width: 48rem) {
      .launcher { right: 1.75rem; bottom: 6.75rem; width: 4rem; height: 4rem; }
      .hint { right: 6.5rem; bottom: 7.9rem; }
      .panel { right: 6.75rem; bottom: 1.75rem; }
    }
    @keyframes pulse { from { opacity: .8; } to { transform: scale(1.6); opacity: 0; } }
    @keyframes shine { 0%, 40% { background-position: 150% 0, 0 0; } 80%, 100% { background-position: -50% 0, 0 0; } }
    @keyframes flicker { to { transform: scale(.8, 1.15) rotate(6deg); } }
    @keyframes twinkle { 50% { transform: scale(.35) rotate(90deg); opacity: .3; } }
    @keyframes hint { 0% { opacity: 0; transform: translateX(.75rem); } 8%, 90% { opacity: 1; transform: none; } 100% { opacity: 0; } }
    @keyframes slide { from { opacity: 0; transform: translateX(-1rem); } }
    @keyframes dot { 50% { transform: translateY(-.3rem); } }
    @keyframes bob { 50% { transform: translateY(-.35rem); } }
    @keyframes rise { from { opacity: 0; transform: translateY(1rem) scale(.95); } }
  `]
})
export class CakeHelperComponent implements OnDestroy {
  readonly open = signal(false);
  readonly typing = signal(false);
  private typingTimer?: ReturnType<typeof setTimeout>;
  readonly messages = signal<ChatMessage[]>([]);
  readonly lastQuestion = signal('');

  readonly faqs: Faq[] = [
    { icon: 'egg', question: 'Are your cakes eggless?', answer: 'Yes, our cakes are 100% eggless.' },
    { icon: 'truck', question: 'Where do you deliver?', answer: 'We deliver in Gwalior only. Message us to confirm your area and time.' },
    { icon: 'rupee', question: 'What is the delivery charge?', answer: 'Delivery is ₹79, and free on orders of ₹999 or more.' },
    { icon: 'design', question: 'Can I get a custom cake?', answer: 'Yes. Use "Customize" in the menu, or send us your idea or photo on WhatsApp.' },
    { icon: 'bag', question: 'How do I order?', answer: 'Choose a cake, add it to your cart or tap Buy now, and confirm on WhatsApp.' },
    { icon: 'clock', question: 'Can I get same-day delivery?', answer: 'It depends on the cake and the time. Please check with us on WhatsApp.' }
  ];

  ask(faq: Faq, body: HTMLElement): void {
    if (this.typing()) return;
    this.messages.update(list => [...list, { from: 'user', text: faq.question }]);
    this.lastQuestion.set(faq.question);
    this.typing.set(true);
    this.showLatest(body);
    this.typingTimer = setTimeout(() => {
      this.typing.set(false);
      this.messages.update(list => [...list, { from: 'bot', text: faq.answer }]);
    }, 700);
  }

  ngOnDestroy(): void {
    clearTimeout(this.typingTimer);
  }

  /** Waits for the new message to render, then brings it into view. */
  private showLatest(body: HTMLElement): void {
    setTimeout(() => {
      const bubbles = body.querySelectorAll('p.user');
      bubbles[bubbles.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  send(input: HTMLInputElement): void {
    const text = input.value.trim();
    if (!text) return;
    this.messages.update(list => [...list, { from: 'user', text }]);
    this.lastQuestion.set(text);
    window.open(this.whatsappLink(text), '_blank', 'noopener,noreferrer');
    input.value = '';
  }

  whatsappLink(question: string): string {
    return `${WHATSAPP}?text=${encodeURIComponent(`Hello Royal Cake Bakery! ${question}`)}`;
  }

  @HostListener('document:keydown.escape')
  close(): void {
    this.open.set(false);
  }
}
