import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TOUR_EVENT } from '../../../core/services/tour';
import { RevealDirective } from '../../../shared/directives/reveal.directive';

@Component({
  selector: 'app-hero',
  imports: [RevealDirective],
  templateUrl: './hero.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  /** asks the dock to start the guided tour (it owns the tour instance) */
  protected startTour(): void {
    document.dispatchEvent(new Event(TOUR_EVENT));
  }
}
