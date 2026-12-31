import {pages, origin} from './src/app/catalog.ts';
import {writeFileSync} from 'node:fs';
writeFileSync('public/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(([path])=>'<url><loc>'+origin+'/'+path+'</loc></url>').join('\n')+'\n</urlset>');
writeFileSync('public/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n');
