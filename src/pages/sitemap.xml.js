import {allPages} from '../data/discovery';
import {xml} from '../data/xml';

export function GET({site}){
 const urls=allPages.map(({url,modified})=>'<url><loc>'+xml(new URL(url,site).href)+'</loc><lastmod>'+modified+'</lastmod></url>');
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>', {headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
