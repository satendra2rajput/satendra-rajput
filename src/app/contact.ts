import { Component } from '@angular/core';
import { Icon } from './icon';
import { phone, profile, whatsapp } from './portfolio-data';

@Component({
  selector: 'contact-links',
  imports: [Icon],
  template: ` <section class="directContact" id="contact">
    @for (link of links; track link.name) {
      <a
        [href]="link.url"
        class="panel"
        [attr.target]="link.name === 'WhatsApp' ? '_blank' : null"
        rel="noopener"
      >
        <ico [name]="link.icon" />
        <div>
          <strong>{{ link.name }}</strong>
          <div>{{ link.value }}</div>
        </div>
        <ico name="arrow-up-right" />
      </a>
    }
  </section>`,
})
export class ContactLinks {
  links = [
    { name: 'Email', icon: 'mail', value: profile.email, url: 'mailto:' + profile.email },
    { name: 'Mobile', icon: 'smartphone', value: phone.label, url: phone.href },
    { name: 'WhatsApp', icon: 'message-circle', value: phone.label, url: whatsapp },
  ];
}
