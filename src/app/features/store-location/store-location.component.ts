import { Component } from '@angular/core';
import { LucideMapPin, LucidePhone } from '@lucide/angular';

@Component({
  selector: 'app-store-location',
  standalone: true,
  imports: [LucideMapPin, LucidePhone],
  templateUrl: './store-location.component.html'
})
export class StoreLocationComponent {}
