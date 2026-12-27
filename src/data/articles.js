export const articles = [
 ['export','bwh-export','外贸独立站','海外客户下单，国内团队运营，服务器放哪里？','用欧美询盘站和跨境商城两个场景，比较线路和全年账单。',88],
 ['operations','bwh-store-operations','店铺运维','大促前怎么备份？出故障后怎样提工单？','用一次支付插件升级，说明 KiwiVM 的自动备份、快照和客服分工。',89],
 ['routes','bwh-dc6-dc9','线路对比','广东电信和联通怎么选 DC6、DC9 和东京？','两组 NodeSeek 路由记录，比较五个机房的末跳延迟。',88],
 ['asia','bwh-asia','亚太评测','香港、东京、大阪 Ultra，哪些访问值得多花钱？','香港晚高峰的不同体验，和西安移动到大阪的 500 次探测。',95],
 ['sla','bwh-dc5-sla','性能与保障','DC5 的 SLA 值多少？和普通电商款算一笔账','对照 NodeQuality 跑分、CPU 持续使用规则和服务补偿。',165],
 ['singapore','bwh-singapore','新加坡评测','新加坡 SG8 单连接很快，晚上也一样吗？','把江苏移动、上海移动和一台 6 核机器的结果分开看。',173],
 ['basic','bwh-basic','建站预算','Basic 从 40G 到 480G，建站该在哪一档停下？','按项目时长、内存和月流量判断升级时机。',45],
 ['limited','bwh-limited','限量款观察','MEGABOX PRO 和常规 40G，硬盘一样就能替代吗？','读懂一份 NodeSeek 的 NQ 与 TQ 晚高峰记录。',45],
 ['dubai','bwh-dubai','中东选购','在迪拜建站，独立套餐和 E-Commerce 怎么选？','比较相同容量的端口、流量、本地互联和起付周期。',115],
 ['roundup','bwh-2026-review-roundup','第三方实测','香港与洛杉矶 VPS 实测汇总','从香港探针、DC9 跑分到 MINIBOX 短期监控。'],
 ['coupon','bwh-2026-coupon-guide','优惠与预算','搬瓦工优惠码怎么核实？','分清首期优惠和续费折扣，看懂实际应付总额。'],
 ['selection','bwh-2026-vps-selection','购买入门','首次购买 BWH，从用途到运维成本','判断业务是否适合自管 VPS，了解开通后的维护工作。']
].map(([key,slug,tag,title,desc,pid])=>({key,slug,tag,title,desc,pid,url:'/articles/'+slug+'/'}));
export const guide = key => articles.find(a=>a.key===key);
