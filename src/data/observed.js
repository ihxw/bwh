// 与每篇公开报告配对的路由观测，不能从另一台机器或官方目录补齐缺测。
const route=(caption,headings,rows)=>({kind:'network',route:true,caption,headings,rows});
const back=(caption,rows,first='机房')=>route(caption,[first,'电信','联通','移动'],rows);
const round=(caption,rows,first='测试端')=>route(caption,[first,'去程 · 国内到 VPS','回程 · VPS 到国内'],rows);
const viaCn2=['CN2 GIA','CN2 转联通','CN2 转移动'];
const dualPremium=['CN2 GIA','AS9929','CMIN2'];
const standard=['电信 163','AS4837','CMI'];
const fourCities=(from,main)=>back(from+'回程 · 北京、上海、广州和成都的三网目标',[
 ['四地探针',main,main,main]
],'范围');

export const observed={
 hangzhou:[round('杭州阿里云实测 · 选取去回程的主要骨干网络，按原记录标注',[
  ['JPTY_1','移动 CMI','AS10099 → AS9929'],
  ['JPOS_1','电信 163 → SoftBank','SoftBank → 电信 163'],
  ['USCA_SJC5','移动 CMIN2','CN2 GT'],
  ['USCA_6','CN2 GT','CN2 GT'],
  ['USCA_9','移动 CMIN2','AS10099 → AS9929 → AS4837'],
  ['USCA_FMT','电信 163','AS6939 → AS4837'],
  ['CABC_6','移动 CMIN2','CN2 GT'],
  ['USCA_8','电信 163','联通 AS4837'],
  ['EUNL_9','AS4837 → AS10099','CN2 GT → 电信 163'],
  ['USCA_2','电信 163','联通 AS4837'],
  ['CABC_1','电信 163','AS6327 → AS4837'],
  ['USNY_8','移动 CMIN2','AS10099 → AS9929 → AS4837'],
  ['USNY_6','电信 163 → AS1299','AS6939 → 电信 163'],
  ['AEDXB_1','移动 CMI','移动 CMI'],
  ['EUNL_2','移动 CMI → AS7578','AS174 → 电信 163']
 ],'机房编号')],
 zhengzhou:[back('郑州三网实测回程 · 跨境主干与国内接入',[
  ['洛杉矶 DC6','CN2 GIA','AS4837','CMI'],
  ['圣何塞',...viaCn2],['温哥华 DC6',...viaCn2],
  ['荷兰 DC9','CN2 GIA','AS10099','CMI'],
  ['迪拜','CMI 转电信','大阪 NTT → AS4837','CMI']
 ])],
 telecom:[back('广东三网回程 · 深圳电信发起的五条去程均经过 CN2',[
  ['洛杉矶 DC9',...dualPremium],['洛杉矶 DC6','CN2 GIA','CN2 转联通','CMIN2'],
  ['圣何塞',...viaCn2],['温哥华 DC6',...viaCn2],['纽约 DC8',...dualPremium]
 ])],
 unicom:[back('回到广东的三网路径 · 以可见跳点和原报告识别结果为准',[
  ['东京 DC1','电信 163','CMI → AS4837','CMI'],
  ['洛杉矶 DC6','CN2 / 163','CN2 → AS4837','CMIN2'],
  ['圣何塞','CN2 GIA','CN2 → AS4837','CN2 转移动'],
  ['洛杉矶 DC9','CN2 GIA','AS10099 → AS9929 → AS4837','CMIN2'],
  ['温哥华 DC6','CN2 GIA','CN2 → AS4837','CN2 转移动']
 ])],
 guangdong:[route('广东电信回程 · NextTrace 路径摘要',['机房','识别线路','经过的网络'],[
  ['洛杉矶 DC6','CN2 GIA','AS4809'],['温哥华','CN2 GIA','AS4809'],
  ['荷兰 DC9','CN2 GT','AS4809 → AS4134'],['东京','电信 163','AS4134'],['迪拜','电信 163','欧洲中转 → AS4134']
 ])],
 dc9Peak:[back('发帖者归纳的回程路径 · 京沪穗联通在该次观测中经 CN2',[
  ['洛杉矶 DC9','CN2 GIA','AS9929 或 CN2','CMIN2']
 ])],
 dc5:[back('融合怪回程识别 · 多个标签表示脚本同时检出，未必按顺序经过',[
  ['北京','CN2 GIA','CN2 GIA','CMI / CMIN2'],['上海','CN2 GIA','CN2 GIA / AS4837','CMI / CMIN2'],
  ['广州','CN2 GIA','CN2 GIA / AS4837','CMI / CMIN2'],['成都','CN2 GIA','AS4837','CMI / CMIN2']
 ],'目标')],
 dc2:[back('DC2 迁移样机 · IPv4 回程识别',[
  ['北京','未识别','AS4837','CMI'],['上海',...standard],['广州',...standard],['成都','电信 163','未列出','未列出']
 ],'目标')],
 dubai:[back('迪拜电商样机 · IPv4 回程识别',[
  ['北京','电信 163','未识别','未识别'],['上海',...standard],['广州','未识别','AS4837','CMI'],['成都',...standard]
 ],'目标')],
 hkBench:[fourCities('香港 Backtrace ','CN2')],
 hkProbe:[fourCities('香港 NextTrace ','CN2 GIA')],
 tokyo:[fourCities('东京 Backtrace ','CN2')],
 osaka:[round('西安移动宽带和大阪 · 主要接入网络',[
  ['西安移动','移动 CMI → 香港 → SoftBank','CTGNet → CN2 → 电信 163 → 移动']
 ])],
 osakaJs:[round('扬州家宽和大阪 · 以原帖可见的路由为准',[
  ['扬州移动','移动 AS9808 出境','AS23764 → AS4809']
 ])],
 sgJs:[round('新加坡去程与回程探测 · 回程目标未确认是同一家宽',[
  ['常州移动','AS9808 → CMIN2 → IT7','IT7 → 电信 CN2']
 ])],
 sgSh:[round('上海移动家宽 · 端到端回程未完成，另测探针观察到 CN2 GIA / CTG GIA',[
  ['上海移动','到达目标，未列骨干','缺少家宽终点响应']
 ])],
 dc9Small:[back('VPSDuo 提取的三网回程',[
  ['洛杉矶 DC9','CN2 GIA','AS10099 → AS9929','CMIN2']
 ])],
 megabox:[back('TCPQuality IPv4 回程探测 · 京沪粤线路标签',[
  ['北京','CN2 GIA','AS10099 → AS9929','CN2 GIA'],['上海','CN2 GIA','AS10099 → AS9929','CMIN2'],
  ['广东','CN2 GIA','AS10099 → AS9929','CN2 GIA']
 ],'目标')]
};
