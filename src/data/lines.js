import catalog from './catalog.json';

const names={
 USCA_6:'洛杉矶 DC6', USCA_9:'洛杉矶 DC9', USCA_5:'洛杉矶 DC5', USCA_2:'洛杉矶 DC2',
 USCA_FMT:'弗里蒙特', USCA_SJC5:'圣何塞', USNY_6:'纽约 DC6', USNY_8:'纽约 DC8',
 CABC_1:'温哥华 DC1', CABC_6:'温哥华 DC6', JPTY_1:'东京 DC1', JPTY_8:'东京 DC8',
 JPOS_1:'大阪 DC1', JPOS_6:'大阪 DC6', HK_8:'香港 DC8', SG_8:'新加坡 DC8',
 AEDXB_1:'迪拜', EUNL_1:'阿姆斯特丹 DC1', EUNL_2:'阿姆斯特丹 DC2', EUNL_9:'阿姆斯特丹 DC9'
};
export const carrierNames=['电信','联通','移动'];
// 只从官方互联项目生成线路筛选，实测经过某网络不代表提供该项服务。
const declared={
 'China Telecom CN2 GIA': ['cn2-gia',0,'CN2 GIA','AS4809'],
 'China Telecom CTGNet': ['ctgnet',0,'CTGNet','AS23764'],
 'ChinaNet': ['chinanet',0,'ChinaNet','AS4134'],
 'China Unicom Premium': ['premium',1,'Premium','AS10099'],
 'China Unicom': ['unicom',1,'联通互联'],
 'China Mobile CMIN2': ['cmin2',2,'CMIN2','AS58807'],
 'China Mobile': ['mobile',2,'移动互联']
};
const shared={'SoftBank':'softbank','China Direct':'china-direct','du':'uae','Etisalat':'uae'};
export const lineChoices={
 'cn2-gia':'电信 CN2 GIA',ctgnet:'电信 CTGNet',chinanet:'电信 ChinaNet',
 premium:'联通 Premium',cmin2:'移动 CMIN2',softbank:'SoftBank',
 'china-direct':'China Direct',uae:'du / Etisalat',local:'本地互联为主'
};
function describe(code,name){
 const item=catalog.networks[code];
 if(!item)throw Error('缺少官方机房资料 '+code);
 const carriers=[null,null,null],exchanges=[],features=new Set();
 for(const peer of item.peers){
  const row=declared[peer];
  if(row){
    const [feature,i,title,asn]=row;
    carriers[i]={title,asn:asn||null};
    features.add(feature);
  }else{
    if(shared[peer])features.add(shared[peer]);
    exchanges.push(peer);
  }
 }
 const domestic=carriers.map((line,i)=>line?(line.title.includes(carrierNames[i])?line.title:carrierNames[i]+' '+line.title):'').filter(Boolean);
 if(!domestic.length&&!features.size)features.add('local');
 const extras=exchanges.filter(peer=>shared[peer]);
 const brief=domestic.length?domestic.join(' · '):extras.length?extras.join(' / '):
  code==='USCA_FMT'?'Hurricane Electric · 本地互联':code==='CABC_1'?'加拿大本地互联':
  code==='USNY_6'?'DE-CIX · 纽约本地互联':code==='EUNL_2'?'Arelion AS1299 · NL-IX':exchanges.join(' · ');
 const summary=[...domestic,...exchanges].join('、');
 return {code,name,facility:item.facility,carriers,exchanges,features:[...features],brief,summary};
}
export const lines=Object.fromEntries(Object.entries(names).map(([dc,name])=>[dc,describe(dc,name)]));
export const locations=Object.fromEntries(Object.values(lines).map(d=>[d.code,[d.name,d.summary]]));
export const supportsLine=(dc,line)=>!line||lines[dc].features.includes(line);
export const availableAt=(p,m,dc,line)=>p.locations.filter(code=>
 (!dc||dc===code)&&supportsLine(code,line)&&!p.unavailable[m]?.includes(code));

export function groupedLines(codes){
 const groups=new Map();
 for(const code of codes){
   const {brief,name}=lines[code];
   if(!groups.has(brief))groups.set(brief,[]);
   groups.get(brief).push(name);
 }
 return Array.from(groups,([network,places])=>({network,places}));
}
export function shortLines(codes){
 if(!codes.length)return '该周期暂无可选机房';
 const groups=groupedLines(codes);
 if(groups.length===1)return groups[0].places.join('、')+' · '+groups[0].network;
 const keys=new Set(codes.flatMap(code=>lines[code].features));
 const all=Object.keys(lineChoices).filter(k=>keys.has(k)).map(k=>lineChoices[k]);
 return '不同机房可选 '+all.join('、');
}
