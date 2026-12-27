import {plans,locations,path,updated,cycles} from '../data/plans';
import {guide} from '../data/articles';
export function GET({site}){
 const href=url=>new URL(url,site).href;
 return Response.json({
  title:'BWH VPS 指南 · 搬瓦工套餐与报价',url:href('/plans/'),asOf:updated,timeZone:'Asia/Shanghai',currency:'USD',
  notes:'独立整理的报价快照。totalUSD 是所列周期应付总额，非月均价。机房库存随时变化，迪拜独立款没有库存信息。下单前请核实官网订单。',
  datacenters:Object.entries(locations).map(([code,[name,network]])=>({code,name,network,url:href('/datacenters/#'+code)})),
  plans:plans.map(p=>({pid:p.id,title:p.title,series:p.series,url:href(path(p)),guideUrl:href(guide(p.article).url),
   cpuCores:p.cpu,ramMB:p.ram,ssdGB:p.disk,transferGBPerMonth:p.traffic,portMbps:p.port,
   datacenters:p.locations,source:p.group==='dubai'?'BWH Dubai VPS':'BWH Order Catalog',
   billing:Object.entries(p.prices).map(([m,c])=>({months:Number(m),label:cycles[m],totalUSD:(c/100).toFixed(2),
     unavailableDatacenters:p.group==='dubai'?null:p.unavailable[m]||[]})),comment:p.note}))
 });
}
