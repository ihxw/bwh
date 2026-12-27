import catalog from './catalog.json';

export const updated = catalog.date;
export const catalogChanged = catalog.catalogChanged || updated;
export const planChanged = id => catalog.lastChange?.[id] || updated;
export const affiliate = id => 'https://bwh88.net/aff.php?aff=76333' + (id ? '&pid=' + id : '');
export const money = cents => '$' + (cents/100).toFixed(2);
export const cycles = {1:'月付',3:'季付',6:'半年付',12:'年付'};
export const traffic = gb => gb % 1000 ? gb+' GB' : gb/1000+' TB';
export const ram = p => Math.round(p.ram/1024)+' GB';
export const path = p => '/plans/'+p.id+'/';

export const locations = {
  USCA_6:['洛杉矶 DC6','电信 CN2 GIA、移动 CMIN2、联通 Premium'],
  USCA_9:['洛杉矶 DC9','AMD + NVMe，CN2 GIA、CMIN2、联通 Premium'],
  USCA_5:['洛杉矶 DC5','SLA、CN2 GIA、CMIN2、联通 Premium'],
  USCA_2:['洛杉矶 DC2','三网互联，普通线路'],
  USCA_FMT:['弗里蒙特','美西本地互联'],
  USCA_SJC5:['圣何塞','CN2 GIA、CMIN2、联通 Premium'],
  USNY_6:['纽约 DC6','纽约本地互联'],
  USNY_8:['纽约 DC8','CN2 GIA、CMIN2、联通 Premium'],
  CABC_1:['温哥华 DC1','加拿大本地互联'],
  CABC_6:['温哥华 DC6','CN2 GIA、CMIN2、联通 Premium'],
  JPTY_1:['东京 DC1','SoftBank、China Direct'],
  JPTY_8:['东京 DC8','CN2 GIA 互联'],
  JPOS_1:['大阪 DC1','SoftBank 互联'],
  JPOS_6:['大阪 DC6','CN2 GIA 互联'],
  HK_8:['香港 DC8','CN2 GIA、中国移动互联'],
  SG_8:['新加坡 DC8','电信 CN2 GIA、移动 CMIN2'],
  AEDXB_1:['迪拜','阿联酋 DU 与 Etisalat 本地互联'],
  EUNL_1:['阿姆斯特丹 DC1','CTGNet、CMIN2、联通 Premium'],
  EUNL_2:['阿姆斯特丹 DC2','欧洲本地互联'],
  EUNL_9:['阿姆斯特丹 DC9','联通 Premium 互联']
};

export const groups = {
  basic:['Basic KVM','外贸展示站','主要读者在北美或欧洲，站点又能缓存时，先把预算用在内存和备份上。洛杉矶 DC2 有三网互联，不能套用 DC9 的测速。','basic'],
  pro:['CN2 GIA-E','跨境线路与电商','对应官方 E-Commerce 系列。做平台订单同步、海外仓对接或跨境建站，可先比较洛杉矶 DC6 和 DC9。东京 DC1 和大阪 DC1 属于另一种路由，别把整个系列都当成相同的 GIA 线路。','routes'],
  sla:['E-Commerce SLA','订单系统','固定在洛杉矶 DC5，适合需要书面可用率承诺、持续使用 CPU 的服务。更换到其他地区的灵活性较低。','sla'],
  HK_8:['香港 Ultra','华南访客','适合频繁提交表单、订单查询等需要多次往返的应用。香港的月流量额度相对紧张，图片和视频宜独立分发。','asia'],
  JPTY_8:['东京 Ultra','日本业务','适合需要东京落地且依赖 CN2 GIA 互联的业务。若只为接近日本用户，可先比较 E-Commerce 的东京 DC1，两者线路不同。','asia'],
  JPOS_6:['大阪 Ultra','日本低延迟','适合关西用户或数据库也在大阪的应用。与东京 Ultra 比价时，要把应用到数据库的距离也算进去。','asia'],
  SG_8:['新加坡 Ultra','东南亚业务','面向新加坡及周边市场，优先考虑有当地用户或上游接口的应用。国内访客较多时应单独检查晚高峰的去程。','singapore'],
  dubai:['Dubai VPS','中东业务','阿联酋本地 DU、Etisalat 互联是主要卖点。若同时服务其他地区，可与支持迪拜的 E-Commerce 比较流量和付款周期。','dubai']
};

const notes = {
  45:'外贸产品目录、询盘页和个人博客的起点。2 GB 内存适合静态页面和小型应用，带数据库时先算缓存和系统开销。',
  46:'同机运行 WordPress、数据库和缓存时，4 GB 内存比入门档宽裕。可按月买，适合先做一次迁站演练。',
  47:'适合几个中小站点共用数据库。相比 80G 档，内存翻倍，月流量只多 1 TB，下载站升级前先算流量。',
  48:'适合缓存占用接近 8 GB 的多站点环境。若只是日志占满硬盘，先做轮转和归档更省钱。',
  49:'Basic 的大容量选择，适合索引和热数据都较大的项目。相比 320G 只多一核，计算瓶颈未必能靠它解决。',
  88:'平台卖家可用这一档运行轻量订单接口或传输商品资料。2 TB 月流量，支持美西和日本等多个机房，最短预付一个季度。',
  89:'适合平台店铺同步库存、批量上传商品图或运行小型商城。可按月验证线路，首笔付款比 40G 季付低。',
  90:'适合商品图片多、同时有搜索和数据库的站点。5 TB 流量和 5 Gbps 端口一起提升，先排除数据库慢查询。',
  91:'需要约 6 TB 月流量或 8 GB 以上工作内存时值得看。端口与 160G 相同，单次下载不会因扩容自动变快。',
  92:'面向需要大缓存和突发并发下载的应用。10 Gbps 是端口速率，月流量仍是 10 TB，持续传输要另算。',
  93:'64 GB 内存适合大索引和大量热点数据。先估计一个月的出入流量，若接近 12 TB 就对照下面两款 HIBW。',
  160:'月用量稳定超过 12 TB 时再考虑。与普通 1280G 相同的核心数和端口，差价换来 3 TB 月流量。',
  161:'适合每月 15 至 20 TB 的分发业务。超过 15T 档的部分才是升级收益，流量波动大时也要比较外部 CDN。',
  165:'低流量、持续有计算任务的接口可从 DC5 这档开始。3 核适合长期运行，2 GB 左右的内存要留给系统和监控。',
  166:'适合有定时任务、常驻队列和小型数据库的生产站。可以月付验证，再决定是否承担全年成本。',
  167:'适合同时处理订单、报表和库存同步的业务。相比 80G，多出两核和 2 TB 月流量，适合明确遇到并发瓶颈的团队。',
  168:'16 GB 级内存便于保留更多热点数据。建议将 8 TB 月流量与访问日志对照，检查备份窗口内的峰值。',
  169:'面向高并发 API 和大型商品索引。10 核可持续运行的价值取决于实际 CPU 占用，若主要在等待外部接口，优先优化请求。',
  170:'用于持续计算与大内存并存的生产负载。单机容量大，仍需在另一故障域准备恢复副本。',
  171:'适合需要 SLA 且每月传输 12 至 15 TB 的团队。对比普通 1280G，额外预算主要给流量。',
  172:'适合超过 15 TB 的关键分发节点。月流量上限 20 TB，确认回源比例和故障切换预留后再订。',
  115:'面向当地访客的展示页或预约系统可选此档。适合先用一个月观察迪拜访问体验，月流量只有 1 TB。',
  116:'给地区商城留出数据库缓存和队列内存。比 40G 多 1 TB 月流量，适合图片已由 CDN 分担的站点。',
  117:'适合多语言目录和多个应用进程。3 TB 月流量需同时容纳站点访问和公网同步。',
  118:'适合地区性 ERP 或多租户站点。内存翻倍时端口仍为 1 Gbps，出口拥塞应单独处理。',
  119:'适合大索引、缓存服务。若需求集中在流量，上一档到本档只多 1 TB，先评估分发成本。',
  120:'适合在迪拜保留大型工作集的业务。12 核和 64 GB 内存配 6 TB 月流量，重计算任务仍需确认 CPU 持续使用规则。'
};
const regional = {
  HK_8:['小型订单查询或预约页面，500 GB 额度宜优先留给动态请求。','华南客户常用的会员中心可在这档给缓存留空间。','有多个应用进程的跨境店铺可看此档，图片另走 CDN。','适合香港本地多站点部署，升级收益在内存和流量。','适合读多写少的大目录，1 Gbps 端口仍与入门档相同。','用于香港大内存服务。若主要诉求是提升出口速率，扩到顶档也不会提升标称端口。'],
  JPTY_8:['适合先试东京的交易接口，静态资源尽量缓存。','小型日文商城可同时运行应用和队列，留意 1 TB 月流量。','适合东京本地接口聚合，8 GB 内存可容纳更多工作进程。','适合日本多站点共用缓存。端口与 160G 持平，别只为峰值带宽升级。','适合把大索引放在东京应用旁边，减少跨区数据库请求。','面向本地化大内存需求。端口仍为 1.2 Gbps，文件分发需独立规划。'],
  JPOS_6:['适合试用大阪到目标用户的延迟。500 GB 月流量更适合后台和 API。','关西小型商务站可在此档放下更多常驻服务。','多店铺共用订单服务时，优先关注 8 GB 内存和 2 TB 月流量。','适合关西区域多应用节点。与东京同容量方案对照实际付款额。','有大型缓存且要求大阪落地时考虑，月流量比 320G 多 2 TB。','适合需要在关西常驻大型数据集的团队，出口速率与小档相同。'],
  SG_8:['适合作为东南亚业务的首个 API 节点，500 GB 月流量不适合大量视频。','小型跨境商城可用更多内存跑后台，端口与 40G 一致。','适合新加坡多服务部署，端口从 1.5 提升至 2.5 Gbps，有同规格社区跑分可参考。','多语言站和后台作业可共享 16 GB 内存，月流量翻倍至 4 TB。','比 320G 多出一倍端口速率，适合突发同步。持续传输仍需按 6 TB 控制。','适合需要 64 GB 工作集的区域核心服务。端口与 640G 一样，主要增加内存和存储。']
};
export const plans = catalog.plans.map(p=>{
  const [series, use, intro, article] = groups[p.group];
  const note = notes[p.id] || regional[p.group]?.[Math.log2(p.disk/40)];
  if(!note || p.locations.some(dc=>!locations[dc])) throw Error('请补充套餐或机房点评 '+p.id);
  const title = series+' '+p.disk+'G'+(p.traffic>12000?' · '+p.traffic/1000+'T':'');
  const periods = Object.keys(p.prices).map(Number).filter(m=>(p.unavailable[m]?.length||0)<p.locations.length);
  const first = periods[0] || Number(Object.keys(p.prices)[0]);
  return {...p, series,use,intro,article,note,title,periods,first,available:periods.length>0};
}).sort((a,b)=>a.prices[a.first]-b.prices[b.first]);
export const getPlan = id => plans.find(p=>p.id===id);
