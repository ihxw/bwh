// 只在静态构建阶段关联机房与公开样本。页面和 JSON 都直接取报告表格里的值。
import {lines} from './lines';
import {samples,articleSamples} from './benchmarks';
import {guide} from './articles';
import {areas,carriers,probes} from './probes';

const hz=code=>['hangzhou','hangzhou',code,'杭州阿里云去回程'];
const gd=place=>['routes','telecom',place,'广东三网回程'];
const routes={
 USCA_2:['basic','dc2','上海','上海三网回程 · 电商迁入'],
 USCA_5:['sla','dc5','广州','广州三网回程'],
 USCA_6:['routes','tqUs6','广东','广东三网回程'],
 USCA_9:['routes','tqUs9','广东','广东三网回程'],
 USCA_SJC5:gd('圣何塞'), USCA_FMT:hz('USCA_FMT'),
 USNY_6:hz('USNY_6'), USNY_8:gd('纽约 DC8'),
 CABC_1:hz('CABC_1'), CABC_6:gd('温哥华 DC6'),
 HK_8:['asia','tqHk','广东','广东三网回程'],
 JPTY_1:['routes','tqTokyo','上海','上海三网回程'],
 JPTY_8:['asia','tokyo','四地探针','京沪穗蓉三网回程 · 迁入样机'],
 JPOS_1:hz('JPOS_1'),
 JPOS_6:['asia','tqOsakaNight','广东','广东三网晚间回程'],
 SG_8:['singapore','tqSg','广东','广东三网回程'],
 EUNL_1:['export','tqNl1','广东','限量款 · 广东三网回程'],
 EUNL_2:hz('EUNL_2'),
 EUNL_9:['hangzhou','tqNl9','广东','广东三网回程'],
 AEDXB_1:['dubai','dubai','上海','上海三网回程 · 电商迁入']
};

export const examples=Object.fromEntries(Object.entries(routes).map(([code,[article,id,place,label]])=>{
 const sample=samples[id];
 const table=sample?.tables.find(t=>t.route);
 const row=table?.rows.find(r=>r[0]===place);
 if(!lines[code]||!row||!articleSamples[article]?.includes(id)||row.length!==table.headings.length)
   throw Error('线路样本或文章不匹配 '+[code,article,id,place].join(' / '));
 const paths=Object.fromEntries(table.headings.slice(1).map((heading,i)=>[heading,row[i+1]]));
 const probe=probes.find(p=>p.id===id);
 const i=areas.indexOf(place);
 if(probe&&(probe.dc!==code||i<0))throw Error('核对 TCPQuality 的机房与地区 '+id);
 const metrics=probe?Object.fromEntries(carriers.map((carrier,j)=>[carrier,{
    latencyMs:probe.latency[i][j],lossPercent:probe.loss[i][j]
 }])):null;
 return [code,{id,label,place,paths,metrics,source:sample.source,time:sample.when||null,
   note:id==='tqNl1'?sample.caveat:null,url:guide(article).url+'#sample-'+id}];
}));
