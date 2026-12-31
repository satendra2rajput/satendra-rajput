import { Component, input } from '@angular/core';
@Component({
  selector: 'ico',
  template: `<svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <use [attr.href]="'/icons.svg#' + name()" />
  </svg>`,
})
export class Icon {
  name = input.required<string>();
}
