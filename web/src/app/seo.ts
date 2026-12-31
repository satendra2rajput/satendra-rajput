import { inject, Injectable, DOCUMENT } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { TitleStrategy, RouterStateSnapshot } from '@angular/router';
import { origin } from './catalog';
@Injectable()
export class Seo extends TitleStrategy {
  private doc = inject(DOCUMENT);
  private meta = inject(Meta);
  private title = inject(Title);
  override updateTitle(state: RouterStateSnapshot) {
    const route = state.root.firstChild;
    if (!route) return;
    const path = route.routeConfig?.path || '';
    const url = origin + '/' + path;
    const title = this.buildTitle(state) || 'Satendra Rajput';
    const description = route.data['description'];
    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    for (const [k, content] of Object.entries({
      title,
      description,
      url,
      image: origin + '/satendra.webp',
      type: 'website',
      site_name: 'Satendra Rajput',
    }))
      this.meta.updateTag({ property: 'og:' + k, content });
    const canonical =
      this.doc.querySelector('link[rel=canonical]') || this.doc.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', url);
    this.doc.head.appendChild(canonical);
    const person = {
      '@type': 'Person',
      '@id': origin + '/#person',
      name: 'Satendra Rajput',
      url: origin + '/',
      image: origin + '/satendra.webp',
      jobTitle: 'Software Engineer',
      sameAs: [
        'https://github.com/satendra2rajput',
        'https://www.linkedin.com/in/satendra2rajput/',
      ],
    };
    const schema = this.doc.getElementById('identity') || this.doc.createElement('script');
    schema.id = 'identity';
    schema.setAttribute('type', 'application/ld+json');
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        person,
        ...(path.startsWith('services/')
          ? [
              {
                '@type': 'Service',
                url,
                name: title.split(' | ')[0],
                description,
                provider: { '@id': person['@id'] },
              },
            ]
          : []),
      ],
    });
    this.doc.head.appendChild(schema);
  }
}
