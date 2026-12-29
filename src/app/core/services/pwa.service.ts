import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

declare global {
  interface Window {
    __rcbInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

const DISMISS_STORAGE_KEY = 'rcb_pwa_install_dismissed_at';
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly swUpdate = inject(SwUpdate, { optional: true });

  private readonly deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);
  private readonly installed = signal(this.detectStandalone());
  private readonly dismissed = signal(this.isDismissedRecently());
  private readonly updateDismissed = signal(false);

  readonly isIos = this.detectIos();
  readonly updateAvailable = signal(false);
  readonly canPromptInstall = computed(() => Boolean(this.deferredPrompt()));
  readonly showIosHint = computed(() => this.isIos && !this.installed() && !this.canPromptInstall());
  readonly showInstallBanner = computed(
    () => !this.installed() && !this.dismissed() && (this.canPromptInstall() || this.showIosHint())
  );
  readonly showUpdateBanner = computed(() => this.updateAvailable() && !this.updateDismissed());

  constructor() {
    this.listenToInstallEvents();
    this.listenToUpdates();
  }

  async install(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    const promptEvent = this.deferredPrompt();
    if (!promptEvent) {
      return 'unavailable';
    }
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    this.deferredPrompt.set(null);
    if (typeof window !== 'undefined') {
      window.__rcbInstallPrompt = null;
    }
    if (outcome === 'accepted') {
      this.installed.set(true);
    } else {
      this.dismissInstall();
    }
    return outcome;
  }

  dismissInstall(): void {
    this.dismissed.set(true);
    try {
      localStorage.setItem(DISMISS_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage errors in restricted contexts.
    }
  }

  dismissUpdate(): void {
    this.updateDismissed.set(true);
  }

  async applyUpdate(): Promise<void> {
    if (!this.swUpdate?.isEnabled) {
      return;
    }
    const activated = await this.swUpdate.activateUpdate();
    if (activated && typeof window !== 'undefined') {
      window.location.reload();
    }
  }

  private listenToInstallEvents(): void {
    if (typeof window === 'undefined') {
      return;
    }

    if (window.__rcbInstallPrompt) {
      this.deferredPrompt.set(window.__rcbInstallPrompt);
    }

    const onBeforeInstallPrompt = (event: Event): void => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__rcbInstallPrompt = promptEvent;
      this.deferredPrompt.set(promptEvent);
    };

    const onAppInstalled = (): void => {
      window.__rcbInstallPrompt = null;
      this.deferredPrompt.set(null);
      this.installed.set(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    let mediaQuery: MediaQueryList | undefined;
    const onDisplayModeChange = (event: MediaQueryListEvent): void => {
      if (event.matches) {
        this.installed.set(true);
      }
    };
    if (typeof window.matchMedia === 'function') {
      mediaQuery = window.matchMedia('(display-mode: standalone)');
      mediaQuery.addEventListener?.('change', onDisplayModeChange);
    }

    this.destroyRef.onDestroy(() => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
      mediaQuery?.removeEventListener?.('change', onDisplayModeChange);
    });
  }

  private listenToUpdates(): void {
    if (!this.swUpdate?.isEnabled) {
      return;
    }

    const subscription = this.swUpdate.versionUpdates
      .pipe(filter((event): event is VersionReadyEvent => event.type === 'VERSION_READY'))
      .subscribe(() => {
        this.updateDismissed.set(false);
        this.updateAvailable.set(true);
      });

    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  private detectStandalone(): boolean {
    if (typeof window === 'undefined') {
      return false;
    }
    const standaloneMedia = typeof window.matchMedia === 'function'
      && window.matchMedia('(display-mode: standalone)').matches;
    const iosStandalone = Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    return standaloneMedia || iosStandalone;
  }

  private detectIos(): boolean {
    if (typeof navigator === 'undefined') {
      return false;
    }
    const ua = navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  private isDismissedRecently(): boolean {
    try {
      const raw = localStorage.getItem(DISMISS_STORAGE_KEY);
      if (!raw) {
        return false;
      }
      const dismissedAt = Number(raw);
      return Number.isFinite(dismissedAt) && Date.now() - dismissedAt < DISMISS_COOLDOWN_MS;
    } catch {
      return false;
    }
  }
}
