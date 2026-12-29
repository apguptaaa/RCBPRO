import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { PwaService } from './pwa.service';

describe('PwaService', () => {
  beforeEach(() => {
    localStorage.clear();
    window.__rcbInstallPrompt = null;
  });

  it('adopts an early beforeinstallprompt captured before Angular boots', async () => {
    const promptSpy = vi.fn().mockResolvedValue(undefined);
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      platforms: string[];
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      prompt: () => Promise<void>;
    };
    event.platforms = ['web'];
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
    event.prompt = promptSpy;
    window.__rcbInstallPrompt = event;

    TestBed.configureTestingModule({ providers: [PwaService] });
    const service = TestBed.inject(PwaService);

    expect(service.canPromptInstall()).toBe(true);
    const outcome = await service.install();
    expect(outcome).toBe('accepted');
    expect(promptSpy).toHaveBeenCalledOnce();
    expect(window.__rcbInstallPrompt).toBeNull();
  });

  it('shows the install notification even before beforeinstallprompt fires', () => {
    TestBed.configureTestingModule({ providers: [PwaService] });
    const service = TestBed.inject(PwaService);

    expect(service.canPromptInstall()).toBe(false);
    expect(service.showInstallBanner()).toBe(true);
  });

  it('captures beforeinstallprompt and installs on user acceptance', async () => {
    TestBed.configureTestingModule({ providers: [PwaService] });
    const service = TestBed.inject(PwaService);

    expect(service.canPromptInstall()).toBe(false);

    const promptSpy = vi.fn().mockResolvedValue(undefined);
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      platforms: string[];
      userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
      prompt: () => Promise<void>;
    };
    event.platforms = ['web'];
    event.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });
    event.prompt = promptSpy;

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(service.canPromptInstall()).toBe(true);
    expect(service.showInstallBanner()).toBe(true);

    const outcome = await service.install();
    expect(outcome).toBe('accepted');
    expect(promptSpy).toHaveBeenCalledOnce();
    expect(service.canPromptInstall()).toBe(false);
    expect(service.showInstallBanner()).toBe(false);
  });

  it('remembers install banner dismissal', () => {
    TestBed.configureTestingModule({ providers: [PwaService] });
    const service = TestBed.inject(PwaService);

    service.dismissInstall();
    expect(service.showInstallBanner()).toBe(false);
    expect(localStorage.getItem('rcb_pwa_install_dismissed_at')).not.toBeNull();
  });

  it('exposes update banner when SwUpdate emits VERSION_READY', async () => {
    const versionUpdates = new Subject<VersionEvent>();
    const activateUpdate = vi.fn().mockResolvedValue(false);

    TestBed.configureTestingModule({
      providers: [
        PwaService,
        {
          provide: SwUpdate,
          useValue: {
            isEnabled: true,
            versionUpdates: versionUpdates.asObservable(),
            activateUpdate
          }
        }
      ]
    });

    const service = TestBed.inject(PwaService);
    expect(service.showUpdateBanner()).toBe(false);

    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new' }
    });

    expect(service.showUpdateBanner()).toBe(true);
    await service.applyUpdate();
    expect(activateUpdate).toHaveBeenCalledOnce();
  });
});
