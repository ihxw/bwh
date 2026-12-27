import {locations,plans} from './plans';

export const regions=[
  {id:'america',name:'北美',codes:['USCA_2','USCA_5','USCA_6','USCA_9','USCA_SJC5','USCA_FMT','USNY_6','USNY_8','CABC_1','CABC_6'],
   intro:'国内频繁登录美国后台，先比洛杉矶 DC6 和 DC9。只有静态目录、买家集中在美国本地，可以从 DC2 起步。需要合同写明可用率或持续使用 CPU 时，另看 DC5。',
   guides:['routes','sla','basic']},
  {id:'asia',name:'香港、日本与新加坡',codes:['HK_8','JPTY_1','JPTY_8','JPOS_1','JPOS_6','SG_8'],
   intro:'东京 DC1 和大阪 DC1 有 SoftBank 互联，适合先用电商款验证线路。东京 DC8 和大阪 DC6 属于 Ultra，提供 CN2 GIA 互联。旧评测常用 HKHK_8 表示香港 HK_8，用 JPTYO_8 表示东京 JPTY_8。',
   guides:['asia','singapore']},
  {id:'europe',name:'荷兰与阿联酋',codes:['EUNL_1','EUNL_2','EUNL_9','AEDXB_1'],
   intro:'欧洲订单与库存服务可优先放在同一个地区。阿姆斯特丹 DC1、DC9 与 DC2 的互联不同。迪拜有 E-Commerce 和独立月付两种入口，独立款只列月价，库存需到官网确认。',
   guides:['export','hangzhou','dubai']}
];

// 每个机房逐一检查周期库存。最低首付和最低年价可能属于两种配置。
export const offersAt=dc=>{
 const eligible=plans.filter(p=>p.locations.includes(dc));
 const quotes=eligible.flatMap(p=>p.periods.filter(m=>!p.unavailable[m]?.includes(dc))
    .map(m=>({plan:p,months:m,cents:p.prices[m]}))).sort((a,b)=>a.cents-b.cents);
 return {code:dc,name:locations[dc][0],network:locations[dc][1],first:quotes[0],year:quotes.find(q=>q.months===12),
   count:new Set(quotes.map(q=>q.plan.id)).size};
};
export const centers=regions.flatMap(r=>r.codes.map(offersAt));
if(new Set(centers.map(d=>d.code)).size!==Object.keys(locations).length) throw Error('新机房需要补充所属地区');
