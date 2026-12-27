import {plans,locations,path,updated,cycles} from '../data/plans';
import {lines,carrierNames} from '../data/lines';
import {examples} from '../data/pathExamples';
import {guide} from '../data/articles';
export function GET({site}){
 const href=url=>new URL(url,site).href;
 return Response.json({
  title:'BWH VPS 指南 · 搬瓦工套餐与报价',url:href('/plans/'),asOf:updated,timeZone:'Asia/Shanghai',currency:'USD',
  notes:'独立整理的报价快照。totalUSD 是所列周期应付总额，非月均价。机房库存随时变化，迪拜独立款没有库存信息。网络信息来自官方机房目录，carriers 中 null 表示未单独列出该运营商。routeSample 是特定地区和机型的第三方样本，id 对应 benchmarks.json 的报告。下单前请核实官网订单。',
  datacenters:Object.entries(locations).map(([code,[name,network]])=>({
    code,name,network,facility:lines[code].facility,
    carriers:Object.fromEntries(carrierNames.map((name,i)=>[name,lines[code].carriers[i]])),
    otherPeers:lines[code].exchanges,
    routeSample:examples[code]?{...examples[code],url:href(examples[code].url)}:null,url:href('/datacenters/#'+code)
  })),
  plans:plans.map(p=>({pid:p.id,title:p.title,series:p.series,url:href(path(p)),guideUrl:href(guide(p.article).url),
   cpuCores:p.cpu,ramMB:p.ram,ssdGB:p.disk,transferGBPerMonth:p.traffic,portMbps:p.port,
   datacenters:p.locations,source:p.group==='dubai'?'BWH Dubai VPS':'BWH Order Catalog',
   billing:Object.entries(p.prices).map(([m,c])=>({months:Number(m),label:cycles[m],totalUSD:(c/100).toFixed(2),
     unavailableDatacenters:p.group==='dubai'?null:p.unavailable[m]||[]})),comment:p.note}))
 });
}
