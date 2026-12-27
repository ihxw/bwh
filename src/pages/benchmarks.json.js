import {articles} from '../data/articles';
import {samples,articleSamples} from '../data/benchmarks';

export function GET({site}){
 const results=Object.entries(samples).map(([id,sample])=>{
  const pages=articles.filter(a=>articleSamples[a.key]?.includes(id));
  const {name,source,when,method,machine,tables,caveat}=sample;
  return {
   id,name,source,reportedTime:when||null,method,machine,
   notes:caveat||null,
   articles:pages.map(a=>({title:a.title,url:new URL(a.url+'#results',site).href,sampleUrl:new URL(a.url+'#sample-'+id,site).href})),
   tables
  };
 });
 return Response.json({
  title:'BWH VPS 指南 · 公开实测数据整理',
  url:new URL('/articles/',site).href,
  notes:'第三方公开样本节选。字段顺序按各张表的 headings 读取，单位见表题、表头或数值。kind 为 network 时是网络测量，hardware 为硬件测试。reportedTime 为空时，无法确认具体日期。单次测试不代表当前性能或服务承诺。',
  count:results.length,results
 });
}
