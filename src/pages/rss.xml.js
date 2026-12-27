import {articles} from '../data/articles';
import {siteName} from '../data/discovery';
import {xml} from '../data/xml';
export function GET({site}){
 const items=articles.slice().sort((a,b)=>b.published.localeCompare(a.published)).map(a=>{
  const link=xml(new URL(a.url,site).href);
  return '<item><title>'+xml(a.title)+'</title><link>'+link+'</link><guid isPermaLink="true">'+link+'</guid>'+
    '<description>'+xml(a.answer)+'</description><category>'+xml(a.tag)+'</category><pubDate>'+new Date(a.published).toUTCString()+'</pubDate></item>';
 });
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'+
  '<title>'+xml(siteName)+' · 实测与攻略</title><link>'+xml(new URL('/articles/',site).href)+'</link>'+
  '<atom:link href="'+new URL('/rss.xml',site).href+'" rel="self" type="application/rss+xml"/>'+
  '<language>zh-CN</language><description>搬瓦工机房实测、套餐点评和外贸独立站运维指南</description>\n'+
  items.join('\n')+'\n</channel></rss>',{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
