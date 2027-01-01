import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { afterEach, vi } from 'vitest';
import { ApiClientService } from '../../core/services/api-client.service';
import { StoreService } from '../../core/services/store.service';
import { PromoPopupComponent } from './promo-popup.component';

describe('PromoPopupComponent', () => {
  afterEach(() => vi.restoreAllMocks());

  it('shows and keeps the local reward when saving the phone number fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const post = vi.fn().mockRejectedValue(new Error('Failed to fetch'));
    await TestBed.configureTestingModule({
      imports: [PromoPopupComponent],
      providers: [
        { provide: ApiClientService, useValue: { post } },
        { provide: StoreService, useValue: { products: signal([]), whatsappOpen: signal(false) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(PromoPopupComponent);
    const component = fixture.componentInstance;
    component.visible.set(true);
    component.won.set({ label: '10% OFF', code: 'SWEET10', color: '#697360', emoji: '🎉' });
    component.phone.set('1234567890');
    component.name.set('Asha');

    const savingPhone = component.claim();
    await savingPhone;
    fixture.detectChanges();

    expect(post).toHaveBeenCalledWith('/promo/claim', { name: 'Asha', phone: '1234567890' });
    expect(component.won()?.code).toBe('SWEET10');
    expect(fixture.nativeElement.textContent).toContain('SWEET10');
    expect(fixture.nativeElement.textContent).toContain('Your reward code is ready. We could not save your phone number. Please try again.');
    expect(fixture.nativeElement.textContent).not.toContain('Failed to fetch');
    expect(JSON.parse(sessionStorage.getItem('rcb_promo_reward_v1') ?? '{}')).toMatchObject({
      phone: '1234567890',
      offer: 'SWEET10'
    });
    expect(fixture.nativeElement.querySelector('[role="timer"]')).toBeNull();

    fixture.destroy();
  });
});
