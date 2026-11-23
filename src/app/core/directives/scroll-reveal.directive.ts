import { Directive, ElementRef, Input, OnDestroy, OnInit, inject } from '@angular/core';

/**
 * Lightweight IntersectionObserver-based scroll reveal.
 *
 * Usage:
 *   <div scrollReveal>                        <!-- fade up (default) -->
 *   <div scrollReveal="left">                 <!-- slide from left   -->
 *   <div scrollReveal="right">                <!-- slide from right  -->
 *   <div scrollReveal="scale">                <!-- scale in          -->
 *   <div scrollReveal staggerIndex="2">       <!-- 0.16s extra delay -->
 */
@Directive({
  selector: '[scrollReveal]',
  standalone: true,
})
export class ScrollRevealDirective implements OnInit, OnDestroy {
  @Input('scrollReveal') direction: 'up' | 'left' | 'right' | 'scale' | '' = 'up';
  /** 1-based index used to stagger sibling items */
  @Input() staggerIndex: number = 0;

  private readonly el = inject(ElementRef<HTMLElement>);
  private observer?: IntersectionObserver;

  ngOnInit(): void {
    const host = this.el.nativeElement;

    // Pick base class
    const base =
      this.direction === 'left'  ? 'scroll-reveal-left'  :
      this.direction === 'right' ? 'scroll-reveal-right' :
      this.direction === 'scale' ? 'scroll-reveal-scale' :
      'scroll-reveal';

    host.classList.add(base);

    if (this.staggerIndex > 0) {
      host.classList.add(`stagger-${Math.min(this.staggerIndex, 10)}`);
    }

    this.observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            host.classList.add('is-visible');
            this.observer?.unobserve(host);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
    );

    this.observer.observe(host);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
