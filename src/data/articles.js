import {getPlan,money,planChanged} from './plans';
const cost=(pid,m)=>money(getPlan(pid).prices[m]);
export const commerceRevision='2026-12-27T12:18:38+08:00';
const meta={
 platform:['2026-12-27T10:03:14+08:00','routes','先查订单卡在跨境 ERP、传输途中，还是海外仓回执。能自行部署同步程序，才值得试搬瓦工 VPS。小订单先看往返时间和重试次数，批量上新先测国内上传。'],
 hangzhou:['2026-12-27T09:43:48+08:00','routes','杭州阿里云到洛杉矶 DC9 的平均往返时间为 139.1 ms。一次库存更新若要串行往返 3 次，单这一段就要约 417 ms。美国海外仓收到请求后还要等多久，需另测仓库接口。'],
 export:['2026-12-27T09:15:38+08:00','store','欧美询盘站可以从 Basic 40G 年付 '+cost(45,12)+' 起步。国内团队每天维护北美商城，可先用月付 '+cost(89,1)+' 的 80G 电商款比较洛杉矶 DC6 和 DC9。'],
 operations:['2026-12-27T09:15:38+08:00','backup','升级前单独备份 WooCommerce 数据库和站点文件，再用 KiwiVM 手动创建快照。整机回退前保存新增订单和支付流水，恢复后核对支付、库存和发货记录，再开放结账。'],
 routes:['2026-12-27T09:12:01+08:00','routes','深圳电信样本从本地测到 DC9 约 156 ms、DC6 约 162 ms。换到广东联通，服务器回深圳的末跳是 DC6 低约 4 ms。选机房先对齐运营商和测试方向。'],
 asia:['2026-12-27T09:12:01+08:00','routes','同为 40G 和每月 500 GB 流量，大阪 Ultra 月付 '+cost(134,1)+'，香港 '+cost(95,1)+'，东京 '+cost(108,1)+'。有频繁跨区查询时，把到数据库的往返时间也算进去。'],
 sla:['2026-12-27T09:12:01+08:00','server','DC5 的 40G SLA 方案年付 '+cost(165,12)+'，常规电商 40G 年付 '+cost(88,12)+'。需要持续使用 CPU 或书面可用率承诺的团队，更有理由支付差价。'],
 singapore:['2026-12-27T09:12:01+08:00','routes','在上海移动这组样本里，晚间从新加坡下载的速度比白天慢。单连接降了约 3%，四连接降了约 20%。批量传图的团队还要看上行和重传。'],
 basic:['2026-12-27T09:12:01+08:00','server','长期开一个轻量展示站，Basic 40G 年付 '+cost(45,12)+'。只需一个月的展会页，80G 能按月付 '+cost(46,1)+'，首笔支出更低。'],
 limited:['2026-12-27T09:12:01+08:00','server','MEGABOX PRO 的 40G 只说明磁盘容量。对比常规款还要核对机房、流量和续费资格，历史活动样机的跑分不能套用到在售 Basic。'],
 dubai:['2026-12-27T09:12:01+08:00','routes','在迪拜短期建站，独立 40G 列出的月价是 '+cost(115,1)+'。需要更多流量时，可对照同样支持 AEDXB_1 的 E-Commerce 套餐，并在下单前确认机房。'],
 roundup:['2026-12-27T08:53:46+08:00','routes','香港 80 多个探针的平均延迟为 46.2 ms。洛杉矶 DC9 样机到上海的三网 TCP 大包延迟为 129 至 136 ms。两组测试协议不同，建议按自己的运营商寻找对应样本。'],
 coupon:['2026-12-27T08:45:30+08:00','store','查看购物车里的折扣行、首期总额和续费金额。优惠码验证成功后，仍要确认折扣只适用于首期，还是每次续费都有效。'],
 selection:['2026-12-27T08:45:30+08:00','server','先确定买家所在地、后台操作频率和内存占用，再比较同一周期的订单总额。自管 VPS 还要为系统维护、备份和故障恢复留出预算。']
};
// Products whose price or specifications are discussed in the page body.
const products={
 platform:[88,89,173],export:[45,88,89,165],hangzhou:[88,89],routes:[88,89],asia:[95,108,134],sla:[88,165],
 singapore:[173,175],basic:[45,46,47,48,49],dubai:[88,89,115,116],operations:[89],limited:[45]
};
// 只列文中涉及的在售机房。旧机房与限量样机单列在对应记录里。
const articleDC={
 platform:['SG_8','USCA_6','USCA_9','JPTY_1','JPOS_1','EUNL_9'],
 export:['EUNL_2','EUNL_1','USNY_8','USCA_6','USCA_9','USCA_5'],
 operations:['USCA_5'],
 hangzhou:['JPTY_1','JPOS_1','USCA_6','USCA_9','EUNL_9','EUNL_2'],
 routes:['USCA_6','USCA_9','USCA_SJC5','CABC_6','USNY_8','JPTY_1','JPTY_8'],
 asia:['HK_8','JPTY_8','JPOS_6','JPTY_1','JPOS_1'],sla:['USCA_5'],singapore:['SG_8'],
 limited:['USCA_2','USCA_5','USCA_9'],
 basic:['USCA_2','USCA_FMT','CABC_1','USNY_6','EUNL_2','USCA_9'],dubai:['AEDXB_1'],
 roundup:['HK_8','USCA_9']
};
export const articles = [
 ['platform','bwh-platform-network','平台店铺选线','跨境电商 ERP 订单同步慢，怎么选搬瓦工 VPS 线路？','从国内 ERP 到海外仓，分段查订单超时和重试。用上海移动上传实测估算传图时间，再比较 80G 月付与 40G 季付。',89],
 ['export','bwh-export','外贸独立站','外贸独立站服务器怎么选？搬瓦工欧美询盘站与商城成本对比','为欧美询盘站和跨境电商独立站选择海外服务器。按浏览量、商品图片和备份估算月流量，再比较 Basic 与电商款的首付和全年成本。',88],
 ['hangzhou','bwh-hangzhou-network','海外仓同步','海外仓订单同步慢？杭州到搬瓦工 15 个机房的网络实测','根据杭州阿里云到美西、日本和荷兰等地的 Ping、iPerf3 与 HTTP 记录，估算对接美国海外仓时，库存接口往返 1、3、10 次分别要等多久。',89],
 ['operations','bwh-store-operations','店铺运维','WooCommerce 升级前如何备份？搬瓦工快照与订单恢复步骤','以支付插件升级为例，说明 KiwiVM 自动备份、手动快照与客服工单的分工。按清单核对回退期间的订单、收款、库存与发货。',89],
 ['routes','bwh-dc6-dc9','美国 VPS 评测','美国 VPS 怎么选？搬瓦工洛杉矶 DC6、DC9 三网实测与东京对照','对照 DC6、DC9 和东京 DC1 的三网延迟、上传、下载与重传，另有两台洛杉矶样机的 TCP、UDP 回程与硬件测试。',88],
 ['asia','bwh-asia','亚太评测','搬瓦工香港 VPS 与日本机房怎么选？三网延迟、上传与成本对比','对照香港、东京和大阪 Ultra 的同周期报价与月流量。结合浙江三网下载、广东电信上传和河南延迟，判断传商品图和查库存该选哪里。',95],
 ['sla','bwh-dc5-sla','性能与保障','搬瓦工 DC5 SLA 评测，和普通电商款一年差多少？','查看 DC5 对国内三网的双向测速和 NQ 硬件成绩，核对持续使用规则与 SLA 补偿。',165],
 ['singapore','bwh-singapore','新加坡评测','搬瓦工新加坡 SG8 评测，晚高峰下载和白天差多少？','比较上海移动昼夜上传下载、京沪粤三网重传和 6 核机器的跑分。',173],
 ['basic','bwh-basic','建站预算','Basic 从 40G 到 480G，建站该在哪一档停下？','按项目时长、内存和月流量判断升级时机。',45],
 ['limited','bwh-limited','限量款观察','MEGABOX PRO 和常规 40G，硬盘一样就能替代吗？','从京沪粤的双向测速、回程重传和三网延迟，读懂限量机器的晚高峰表现。',45],
 ['dubai','bwh-dubai','中东选购','在迪拜建站，独立套餐和 E-Commerce 怎么选？','查看电商款迪拜样机的京沪粤测速，再比较独立款的流量、本地互联和起付周期。',115],
 ['roundup','bwh-2026-review-roundup','第三方实测','2026 搬瓦工香港与洛杉矶 VPS 实测汇总','从香港探针、DC9 跑分到 MINIBOX 短期监控。'],
 ['coupon','bwh-2026-coupon-guide','优惠与预算','2026 搬瓦工优惠码怎么核实？先看结账总额','分清首期优惠和续费折扣，看懂实际应付总额。'],
 ['selection','bwh-2026-vps-selection','购买入门','首次购买 BWH VPS，如何选线路和估算运维成本？','判断业务是否适合自管 VPS，了解开通后的维护工作。']
].map(([key,slug,tag,title,desc,pid])=>{
  const [published,topic,answer]=meta[key];
  const revision=['platform','hangzhou','export','operations','asia','routes'].includes(key)?commerceRevision:
    key==='coupon'?'2026-12-27T09:36:19+08:00':'2026-12-27T11:08:02+08:00';
  const modified=[revision,...(products[key]||[pid].filter(Boolean)).map(planChanged)].sort().at(-1);
  return {key,slug,tag,title,desc,pid,datacenters:articleDC[key]||[],url:'/articles/'+slug+'/',published,modified,topic,answer};
});
export const guide = key => articles.find(a=>a.key===key);
