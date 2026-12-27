import {articles,commerceRevision} from './articles';
import {plans,path,cycles,traffic,money,catalogChanged,planChanged} from './plans';
import {centers} from './datacenters';

export const siteName='BWH VPS 指南';
const edition='2026-12-27T11:08:02+08:00';
const latest=(one,two)=>one>two?one:two;
const planEdition=latest(catalogChanged,edition);
const productEdition=p=>latest(planChanged(p.id),edition);
const articleEdition=articles.map(a=>a.modified).sort().at(-1);
const sections={
  '/': [siteName,[planEdition,articleEdition].sort().at(-1),'WebPage','store'],
  '/plans/':['套餐对比',latest(planEdition,commerceRevision),'CollectionPage','server'],
  '/datacenters/':['机房线路',latest(planEdition,commerceRevision),'CollectionPage','routes'],
  '/articles/':['实测与攻略',articleEdition,'CollectionPage','routes'],
  '/about/':['关于本站',planEdition,'AboutPage','server'],
  '/disclosure/':['推广披露','2026-12-27','WebPage','server']
};
export const allPages=[
  ...Object.entries(sections).map(([url,[,modified]])=>({url,modified})),
  ...articles.map(({url,modified})=>({url,modified})),
  ...plans.map(p=>({url:path(p),modified:productEdition(p)}))
];

export function planSummary(p){
  const quote=p.available ? cycles[p.first]+' '+money(p.prices[p.first])+(p.first!==12 && p.periods.includes(12)?'，年付 '+money(p.prices[12]):''):'暂时没有可选周期';
  return '搬瓦工 '+p.title+' 的配置为 '+p.cpu+' 核、'+p.ram+' MB 内存、'+p.disk+' GB SSD、每月 '+traffic(p.traffic)+' 流量。'+quote+'。';
}

export function describe(site,{title,description,article:a,plan:p},pathname){
 const absolute=url=>new URL(url,site).href;
 const url=absolute(pathname);
 const root=absolute('/');
 const [name,modified,type,topic]=a?[a.title,a.modified,'WebPage',a.topic]:p?[p.title,productEdition(p),'WebPage',p.group==='pro'?'store':'server']:sections[pathname];
 const parent=a?'/articles/':p?'/plans/':null;
 const crumbs=pathname==='/'?[]:[{name:'首页',url:root},...(parent?[{name:sections[parent][0],url:absolute(parent)}]:[]),{name,url}];
 const image=absolute('/images/'+topic+'.png');
 const publisher={'@type':'Organization','@id':root+'#publisher',name:siteName,url:absolute('/about/'),logo:absolute('/icon-192.png')};
 const website={'@type':'WebSite','@id':root+'#site',url:root,name:siteName,alternateName:'搬瓦工 VPS 指南',inLanguage:'zh-CN',publisher:{'@id':publisher['@id']}};
 const page={'@type':type,'@id':url+'#page',url,name:title,description,dateModified:modified,inLanguage:'zh-CN',isPartOf:{'@id':website['@id']},publisher:{'@id':publisher['@id']}};
 const graph=[publisher,website,page];
 if(crumbs.length){
   page.breadcrumb={'@id':url+'#breadcrumb'};
   graph.push({'@type':'BreadcrumbList','@id':page.breadcrumb['@id'],itemListElement:crumbs.map((c,i)=>({'@type':'ListItem',position:i+1,name:c.name,item:c.url}))});
 }
 if(a){
   page.mainEntity={'@id':url+'#article'};
   graph.push({'@type':'Article','@id':page.mainEntity['@id'],mainEntityOfPage:{'@id':page['@id']},url,headline:a.title,description,articleSection:a.tag,
    author:{'@id':publisher['@id']},publisher:{'@id':publisher['@id']},image:[image],datePublished:a.published,dateModified:modified,inLanguage:'zh-CN'});
 }
 if(p){
   const provider={'@type':'Organization',name:'BandwagonHost',url:'https://bwh88.net/'};
   page.mainEntity={'@id':url+'#service'};
   graph.push({'@type':'Service','@id':page.mainEntity['@id'],name:'BandwagonHost '+p.title,description:planSummary(p),serviceType:'KVM VPS',provider,
    identifier:{'@type':'PropertyValue',propertyID:'BWH PID',value:p.id},
    offers:p.periods.map(m=>({
     '@type':'Offer',name:p.title+' '+cycles[m],seller:provider,price:(p.prices[m]/100).toFixed(2),priceCurrency:'USD',
     priceSpecification:{'@type':'UnitPriceSpecification',priceCurrency:'USD',price:(p.prices[m]/100).toFixed(2),billingDuration:'P'+m+'M'}
    }))});
 }
 const entries=pathname==='/articles/'?articles.map(x=>[x.title,x.url]):
  pathname==='/plans/'?plans.map(x=>[x.title,path(x)]):
  pathname==='/datacenters/'?centers.map(x=>[x.name+' '+x.code,pathname+'#'+x.code]):null;
 if(entries){
   page.mainEntity={'@id':url+'#items'};
   graph.push({'@type':'ItemList','@id':page.mainEntity['@id'],numberOfItems:entries.length,itemListElement:entries.map(([t,href],i)=>({'@type':'ListItem',position:i+1,name:t,url:absolute(href)}))});
 }
 return {url,crumbs,image,modified,json:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')};
}
