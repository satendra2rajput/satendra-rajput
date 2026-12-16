export interface PageSeo {
  title: string;
  description: string;
  /** site-relative, leading slash — e.g. '/' */
  path: string;
  type?: 'website' | 'article';
  /** site-relative, leading slash — defaults to the site's general share image */
  image?: string;
  /** ISO date, 'article' only */
  publishedTime?: string;
  /** hides the page from search results — for pages that should not be indexed */
  noindex?: boolean;
}
