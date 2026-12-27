import {plans,path} from '../data/plans';
import {articles} from '../data/articles';
export function GET({site}){
  const urls=['/','/about/','/disclosure/','/plans/','/articles/',...articles.map(a=>a.url),...plans.map(path)];
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    urls.map(url=>'<url><loc>'+new URL(url,site).href+'</loc></url>').join('\n')+'\n</urlset>',{
    headers:{'Content-Type':'application/xml'}
  });
}
