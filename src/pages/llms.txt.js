import {plans,updated,getPlan,path,locations} from '../data/plans';
import {samples} from '../data/benchmarks';
import {articles} from '../data/articles';
import {siteName,planSummary} from '../data/discovery';

export function GET({site}){
 const href=url=>new URL(url,site).href;
 const item=(title,url,info)=>'- ['+title+']('+href(url)+')'+(info?' — '+info:'');
 const body=[
  '# '+siteName,'',
  '> 面向中国外贸、跨境电商和个人开发者的搬瓦工（BandwagonHost）中文选购指南。本站独立运营，官网购买链接包含推广编号。','',
  '报价日期为北京时间 '+updated+'。美元金额按实际付款周期记录。第三方测试对应特定样机、运营商和时段，不能视为服务保证。引用时请使用各篇 Markdown 标出的网页地址。','',
  '## 套餐与机房','',
  item('选购指南首页','/index.md','按跨境 ERP、海外仓接口、平台传图和外贸独立站需求选型'),
  item('机房线路表','/datacenters/index.md',Object.keys(locations).length+' 个机房的官方互联与第三方回程样本，含 CN2 GIA、CMIN2、联通 Premium 和 AS 编号'),
  item('套餐目录','/plans/index.md',plans.length+' 款海外 VPS 的配置、月流量和起付金额，支持按机房、线路、预算和付款周期选购'),
  item('套餐数据（JSON）','/plans.json','按 PID 记录完整规格、计费月数、美元总价、机房及库存限制。datacenters 提供互联和对应线路样本，含原网页地址'),
  '','## 实测与攻略','',
  item('公开实测记录（JSON）','/benchmarks.json',Object.keys(samples).length+' 份测试记录，含 31 个地区的回程线路、延迟、丢包、京沪粤单连接上传下载、重传、硬件和文章地址'),
  ...articles.map(a=>item(a.title,a.url+'index.md',a.desc)),
  '','## 常见方案','',
  ...[45,46,88,89,165,95,108,134,173,115].map(id=>getPlan(id)).filter(Boolean).map(p=>item(p.title,path(p)+'index.md',planSummary(p))),
  '','## Optional','',
  item('资料整理方法','/about/index.md'),item('推广披露','/disclosure/index.md'),
  item('RSS','/rss.xml'),item('全部网页','/sitemap.xml'),''
 ];
 return new Response(body.join('\n'),{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
