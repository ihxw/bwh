import {samples} from './benchmarks';

// 摘要直接从对应样本取值，避免把不同测试端点的延迟和吞吐量拼在一起。
const read=(id,caption,point,column)=>{
 const data=samples[id].tables.find(t=>t.kind==='network'&&!t.route&&t.caption.startsWith(caption));
 const value=data?.rows.find(r=>r[0]===point)?.[column];
 if(value==null)throw new Error('Missing network measurement '+[id,caption,point,column].join(' / '));
 return String(value);
};
const mbps=n=>n+' Mbps';
const ms=n=>n+' ms';
const vps=(id,point,scope)=>{
 const cell=i=>read(id,'融合怪',point,i);
 return {scope,stats:[['延迟',ms(cell(3))],['VPS 发送',mbps(cell(1))],['VPS 接收',mbps(cell(2))]]};
};
const tcp=(id,point,scope)=>{
 const cell=i=>read(id,'单连接速率',point,i);
 return {scope,stats:[['回程重传',cell(3)],['国内下载',mbps(cell(1))],['国内上传',mbps(cell(2))]]};
};
const zhejiang=(id,city,isp)=>({
 scope:'浙江'+isp+'从'+city+'下载 · 香港 40G 测试机'+(id==='hkBench'?'':'迁入'),
 stats:[['平均延迟',ms(read(id,'浙江三网',isp,1))],['Ping 丢包',read(id,'浙江三网',isp,2)],['单连接下载',mbps(read(id,'iPerf3 -R',isp,1))]]
});
export const highlights={
 guangdong:tcp('guangdong','洛杉矶 DC6','广东电信与洛杉矶 DC6 · 单连接'),
 megabox:tcp('megabox','广东联通','广东联通与 MEGABOX PRO · 晚间单连接'),
 dc5:vps('dc5','苏州移动','洛杉矶 DC5 与苏州移动 · 此次接收异常偏低'),
 dc2:vps('dc2','北京联通','洛杉矶 DC2 与北京联通 · 电商迁移样机，非 Basic 实测'),
 dubai:vps('dubai','深圳移动','迪拜与深圳移动 · 电商迁移样机，非独立款实测'),
 hkBench:zhejiang('hkBench','香港','联通'),
 tokyo:zhejiang('tokyo','东京','电信'),
 osakaNet:zhejiang('osakaNet','大阪','联通'),
 osakaJs:{scope:'扬州移动从大阪 Ultra 下载 · 单连接晚间两轮',stats:[
  ['晚间丢包',read('osakaJs','两时段','丢包率',2)],['晚间首轮',mbps(read('osakaJs','两时段','单连接下载首轮',2))],
  ['晚间复测',mbps(read('osakaJs','两时段','单连接下载复测',2))]
 ]},
 sgSh:{scope:'上海移动与新加坡 40G · 晚间单连接',stats:[
  ['平均延迟',read('sgSh','Ping','平均值',2)],['上海下载',mbps(read('sgSh','iPerf3','单连接下载',2))],
  ['上海上传',mbps(read('sgSh','iPerf3','单连接上传',2))]
 ]},
 hangzhou:{scope:'杭州阿里云与东京 DC1 · 上午单连接',stats:[
  ['平均延迟',read('hangzhou','各站','JPTY_1',1)],['杭州下载',mbps(read('hangzhou','iPerf3 · 杭州下载','JPTY_1',1))],
  ['杭州上传',mbps(read('hangzhou','iPerf3 · 杭州上传','JPTY_1',1))]
 ]},
 hkProbe:{scope:'香港 HKHK_8 从新加坡接收 · 海外节点互测',stats:[
  ['延迟',ms(read('hkProbe','YABS · 香港','新加坡',2))],['接收速度',read('hkProbe','YABS · 香港','新加坡',1)+' Gbps']
 ]}
};
