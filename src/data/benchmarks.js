import {netQuality,networkNote} from './netquality';
import {observed} from './observed';
import {netTable,networkReports,networkTables,zhejiangContext} from './network';
// 仅保留公开样本中的数值，按工具区分。每份数据都指明来源编号、样机和测量范围。
const table = (caption, headings, rows) => ({kind:'hardware',caption,headings,rows});
const scores = rows => table('CPU 基准成绩', ['测试工具','单线程 / 单核','多线程 / 多核'],rows);
const disk = (tool, values) => table(tool+' · 磁盘吞吐量（MB/s）',['块大小与队列','读取','写入'],
  ['4K 随机 Q1','4K 随机 Q32','1M 顺序 Q1','1M 顺序 Q8'].map((name,i)=>[name,...values[i]]));
const yabs = (read,write) => table('YABS · fio 混合读写（各占 50%）',['块大小','读速率','写速率'],
  ['4K','64K','512K','1M'].map((name,i)=>[name,read[i],write[i]]));
const nq = (name, id, when, machine, sysbench, gb5, io, tool='fio') => ({
  name, source:'NodeSeek #'+id, when, method:'NodeQuality 硬件报告', machine,
  tables:[
    scores([['Sysbench',...sysbench],...(gb5 ? [['Geekbench 5',...gb5]] : [])]),
    disk(tool,io)
  ]
});

// 杭州机房测试。依次为平均 RTT（ms）、未回复数、单连接下载、八连接下载、HTTP 下载（Mbps）。
export const hangzhou=[
 ['JPTY_1',36.6,0,622,1914,657],
 ['JPOS_1',49.3,6,433,301,204],
 ['USCA_SJC5',134.0,0,181,138,170],
 ['USCA_6',135.8,0,171,155,171],
 ['USCA_9',139.1,0,174,347,171],
 ['USCA_FMT',144.4,0,184,178,169],
 ['CABC_6',157.3,0,157,81,146],
 ['USCA_8',159.8,0,160,33,148],
 ['EUNL_9',161.6,4,44,20,36],
 ['USCA_2',178.3,0,139,15,37],
 ['CABC_1',181.5,0,137,79,129],
 ['USNY_8',195.5,0,132,68,122],
 ['USNY_6',215.1,7,44,9,53],
 ['AEDXB_1',243.3,0,99,46,94],
 ['EUNL_2',302.4,11,19,8,16]
];

const reports = {
  hangzhou:{
    name:'杭州阿里云到 15 个机房',source:'NodeSeek #945932',when:'2026-09-24 09:07–10:52 北京时间',method:'Ping、iPerf3、curl',
    machine:'杭州多线 BGP 云主机，目标为同一台按顺序迁移的旧款 20G VPS。各机房发 150 个 Ping，间隔 0.2 秒。下载由 VPS 发往杭州，上传方向相反。',
    tables:[
      netTable('各站平均 RTT、未回复数与 HTTP 下载',['机房编号','平均 RTT','未回复','HTTP'],
        hangzhou.map(([code,ms,lost,,,http])=>[code,ms.toFixed(1)+' ms',lost+' / 150',http+' Mbps'])),
      netTable('iPerf3 · 杭州下载速率（Mbps）',['机房编号','单连接下载','八连接下载'],
        hangzhou.map(([code,,,one,eight])=>[code,one,eight]))
    ],
    caveat:'iPerf3 每项测速 10 秒，去掉起始 2 秒。HTTP 用 1 GB 文件、限时 30 秒，按实际收到的字节数换算。DC6 单连接上传 3 Mbps 为原始读数，和八连接差距很大，建议复测。未测上传的机房不列入上传表。USCA_8 是历史测试节点，当前目录无此项。'
  },
  zhengzhou:{
    name:'五个电商机房回郑州三网',source:'NodeSeek #942908',method:'回程路由追踪',
    machine:'BWH E-Commerce 系列，五个机房分别探测郑州三家运营商。现有摘录未标明具体测试日期。',
    tables:[netTable('目标端路由往返延迟（ms）',['机房','电信','联通','移动'],[
      ['洛杉矶 DC6','157.07','163.42','151.17'],['圣何塞','154.65','169.37','151.36'],
      ['温哥华 DC6','176.29','176.54','173.54'],['荷兰 DC9','216.05','156.08','251.28'],['迪拜','238.23','361.16','209.04']
    ])],
    caveat:'相同机房到不同运营商的回程差异可能比跨城市更大。客户在海外时还需观察买家端。'
  },
  tokyo:{
    name:'东京 JPTYO_8 · 香港 40G 迁入',label:'东京三网测速与跑分',source:'StockVPS / NodeSeek #711928',when:'2026-04-30 23:36 PDT（YABS）',method:'Ping、iPerf3、YABS',
    machine:'香港 CN2 GIA 套餐迁入日本东京后的样机，AMD EPYC Genoa，2 核、2.0 GiB 内存、39.3 GiB 磁盘，Debian 12。'+zhejiangContext,
    tables:[scores([['Geekbench 5',1017,2028],['Geekbench 6',1340,2420]]),
      yabs(['131.73 MB/s','1.23 GB/s','2.15 GB/s','2.63 GB/s'],['132.07 MB/s','1.24 GB/s','2.27 GB/s','2.81 GB/s'])],
    caveat:'两处发布的浙江三网测速数据相同，在这里合并为一份。不能据此推断新购东京款的硬件、迁移权限或晚高峰带宽。'
  },
  henan:{
    name:'河南三网与三个 Ultra 机房',label:'河南三网',source:'NodeSeek #715179',method:'网络质量报告、Sysbench',
    machine:'临时 Ultra 样机依次测试香港、东京和大阪。报告提供河南三网大致延迟区间，摘录未明确日期。',
    tables:[netTable('河南地区观测范围和同帖多核跑分',['机房','大致 RTT','Sysbench 多核'],[
      ['香港','40–50 ms',6651],['东京','70–90 ms',3184],['大阪','80–105 ms',8011]
    ]),table('磁盘顺序吞吐量（MB/s）',['机房','读取','写入'],[
      ['香港',6690,4613],['东京',5543,3894],['大阪',10334,7087]
    ])],
    caveat:'这些区间是作者的区域概括，不能当作同一条家宽的最低和最高值。顺序读写不代表数据库随机 I/O。'
  },
  telecom:{
    name:'深圳电信与北美五机房',source:'NodeSeek #943221',method:'ITDOG、NextTrace 与 Geekbench 5',
    machine:'E-Commerce 的五台 2 核、约 1 GB 内存、20 GB 硬盘样机。现有摘录未标明测试日期。',
    tables:[
      netTable('两端分别探测的往返延迟（约数）',['机房','深圳发起','VPS 发起','去程末跳丢包'],[
        ['洛杉矶 DC9','156 ms','156 ms','0%'],['洛杉矶 DC6','162 ms','156 ms','0%'],
        ['圣何塞','170 ms','165 ms','0%'],['温哥华 DC6','192 ms','187 ms','0%'],['纽约 USNY_8','223 ms','218 ms','0%']
      ]),
      table('Geekbench 5 · 同一组样机',['机房','处理器系列','单核','多核'],[
        ['洛杉矶 DC9','EPYC Genoa',734,1358],['洛杉矶 DC6','Xeon',509,952],['圣何塞','Xeon',837,1604],
        ['温哥华 DC6','EPYC Genoa',1363,2614],['纽约 USNY_8','EPYC Genoa',904,1685]
      ])
    ],
    caveat:'两端发起的读数都是往返时间。0% 只描述深圳发起的这一轮目标探测。'
  },
  unicom:{
    name:'五机房回深圳联通',source:'NodeSeek #939065',method:'NextTrace',
    machine:'E-Commerce 的五台 VPS 探测同一广东联通目标。现有摘录未标明测试日期。',
    tables:[netTable('末跳 RTT 与途经网络',['出发机房','途经网络或节点','末跳 RTT'],[
      ['东京 DC1','上海移动 CMI 转广东联通','59.82 ms'],['洛杉矶 DC6','广州 CN2 转联通','168.54 ms'],
      ['圣何塞 SJC5','广州 CN2 转联通','171.14 ms'],['洛杉矶 DC9','上海 AS10099、广州 AS9929','172.69 ms'],
      ['温哥华 DC6','美国节点、广州 CN2','187.75 ms']
    ])],
    caveat:'仅为一次末跳读数，无法推算晚高峰平均延迟。东京样本为 JPTY_1，不能套用到东京 Ultra。'
  },
  dc6:{...nq('洛杉矶 DC6 · 两核样机',1097051,'2026-12-01 14:22 CST','Intel Xeon Sierra Forest，2 核、2.0 GB 内存、系统识别磁盘 38G。',
    ['737.96','1443.93'],[500,952],[['11.0','10.9'],[166,79.5],[756,948],[2583,1930]]),
    method:'NodeQuality、NetQuality',caveat:networkNote
  },
  dc9:{...nq('洛杉矶 DC9 · 两核样机',1105481,'2026-12-04 10:40 CST','AMD EPYC Genoa，2 核、2.0 GB 内存、系统识别磁盘 38G。',
    ['3467.78','6761.17'],[966,1735],[[20.8,26.8],[353,327],[1401,2398],[7915,5835]]),
    method:'NodeQuality、NetQuality',caveat:networkNote
  },
  dc5:{...nq('洛杉矶 DC5 · E-Commerce SLA',707928,'2026-04-30 13:03 CST','AMD EPYC Genoa，3 核、2.0 GB 内存、系统识别磁盘 39G。',
    ['3625.93','10669.17'],null,[[26.6,35.5],[413,372],[2490,2447],[10296,6282]],'Crystal'),
    method:'NodeQuality、融合怪',caveat:'测速和硬件采集分属同帖两轮测试。未列丢包率。苏州移动接收仅 0.07 Mbps，自动测速点的延迟也偏高，均保留原值。SLA 不保证这些节点的速度。'
  },
  sg160:{...nq('新加坡 SG8 · 六核样机',763580,'2026-06-06 08:57 CST','AMD EPYC Genoa，6 核、7.8 GB 内存、系统识别磁盘 157G。',
    ['4356.30','25333.02'],[1349,7231],[['29.0',42.1],[462,394],[1787,3380],[11432,10449]]),
    caveat:'该机未取得可核实的逐项测速数值。另列的 SG8 40G 测速来自不同配置，只作线路参考。'
  },
  megabox:{
    ...nq('洛杉矶 · NODESEEK-MEGABOX-PRO',1153690,'2026-12-24 21:10 CST','限量版样机。AMD EPYC Genoa，2 核、2.0 GB 内存、系统识别磁盘 40G。',
      ['1456.21','2485.86'],null,[[15.3,22.3],[254,209],[957,1253],[4368,3593]],'Crystal'),
    method:'NodeQuality、TCPQuality',
    machine:'限量版，AMD EPYC Genoa，2 核、2.0 GB 内存、40G 磁盘。硬件采集于 21:10，TCPQuality 于 21:21 测试 IPv4 单连接。',
    caveat:'NQ 的杭州、宁波电信，上海、香港联通及苏州、深圳移动测速均报错，无有效速率。上方北京、上海和广东的双向数据来自另一次 TCPQuality 测试。该限量版不在常规目录。'
  },
  dc2:{
    name:'洛杉矶 DC2 · E-Commerce 迁移样机',source:'NodeSeek #594371',when:'2026-01-23 PST',method:'融合怪、YABS',
    machine:'USCA_2，AMD EPYC Genoa，2 核、1.0 GiB 内存、19.6 GiB 磁盘。',
    tables:[scores([['Sysbench',3642.98,7287.05],['Geekbench 5',1076,2101]]),
      yabs(['238.62 MB/s','1.73 GB/s','3.40 GB/s','3.27 GB/s'],['239.25 MB/s','1.74 GB/s','3.58 GB/s','3.49 GB/s'])],
    caveat:'取自原帖 DC2 部分。融合怪只列出洛杉矶丢包 0%、东京 0.7%，国内节点无丢包数据。瞬时速率可能高于套餐标称端口。Basic 40G 与这台迁移样机的产品、配置均有差异。'
  },
  dubai:{
    name:'迪拜 AEDXB_1 · E-Commerce 迁移样机',source:'NodeSeek #594894',when:'2026-01-23 PST',method:'融合怪、YABS',
    machine:'Intel Xeon Sierra Forest，2 核、1.0 GiB 内存、19.6 GiB 磁盘。独立 Dubai VPS 的资源配额需另行核实。',
    tables:[scores([['Sysbench','802.99','1628.30'],['Geekbench 5',608,1179]]),
      yabs(['62.55 MB/s','931.27 MB/s','1.25 GB/s','955.99 MB/s'],['62.67 MB/s','936.17 MB/s','1.32 GB/s','1.01 GB/s'])],
    caveat:'融合怪的香港、法兰克福和自动测速点丢包率均为 0%，国内节点缺失。跨区结果无法代表阿联酋消费者访问本地商店的时间。'
  },
  hkProbe:{
    name:'香港 HKHK_8 · 三网探针',label:'香港三网 Ping',source:'VPS.app',when:'2026-05-04',method:'Ping、YABS',
    machine:'AMD EPYC Genoa，2 核、2 GiB 内存、40 GB 磁盘。使用超过 80 个探测点。',
    tables:[netTable('各组探针往返时间（ms）',['探针','最小','平均','最大'],[
      ['联通',9,38.7,72],['电信',9,46.6,86],['移动',42,'57.0',92],['全部',2,46.2,92]
    ]), yabs(['187.65 MB/s','1.64 GB/s','2.87 GB/s','3.19 GB/s'],['188.14 MB/s','1.65 GB/s','3.03 GB/s','3.40 GB/s'])],
    caveat:'全部探针中的最小值来自香港本地。少量移动探针超时。海外节点的瞬时速率不能用于推算内地下载或承诺端口速率。'
  },
  hkNight:{
    name:'香港 40G · 晚高峰单连接',label:'香港晚高峰',source:'NodeSeek #615014',method:'Ping 与单连接吞吐测试',
    machine:'香港 HKHK_8，40 GB 硬盘、500 GB 月流量。摘录未标明具体日期。',
    tables:[netTable('原报告接收端记录',['时长','接收数据量','平均速率','发送端重传'],[
      ['30 秒','1.12 GBytes','321 Mbps','45,454'],['60 秒','2.64 GBytes','377 Mbps','131,425'],['60 秒','1.25 GBytes','179 Mbps','97,643']
    ]),netTable('同帖 Ping 记录（ms）',['最小值','均值','最大值','mdev'],[['12.443','13.565','37.182','2.747']])],
    caveat:'三轮输出没有逐条注明运营商。正文中的电信和联通、移动速率区间来自发帖者多日观察，不能直接分配给表中三行。'
  },
  hkBench:{
    name:'香港 Ultra · 商家提供的 40G 样机',label:'香港三网测速与跑分',source:'NodeSeek #711928',when:'2026-04-30 PDT',method:'Ping、iPerf3、YABS',
    machine:'香港 HKHK_8 部分，AMD EPYC Genoa，2 核、2.0 GiB 内存、系统可见 39.3 GiB 磁盘。'+zhejiangContext,
    tables:[scores([['Geekbench 5',1013,1869],['Geekbench 6',1346,2394]]),
      yabs(['195.77 MB/s','1.91 GB/s','4.37 GB/s','4.92 GB/s'],['196.29 MB/s','1.92 GB/s','4.60 GB/s','5.25 GB/s'])],
    caveat:'两个版本的 Geekbench 使用不同评分体系。上表仅涵盖这台样机在香港时的结果。'
  },
  osaka:{
    name:'西安移动到大阪 · 两种 ICMP 探测',source:'NodeSeek #1070191',when:'2026-11-21 下午',method:'Ping、逐跳探测、VPS 对外测速',
    machine:'大阪 CN2 GIA，2 核、2 GB 内存、40 GB 硬盘。西安移动家宽，macOS 客户端。',
    tables:[netTable('两组独立记录',['测量方法','收到 / 发出','未回复','均值（ms）'],[
      ['五轮 Ping','1500/1500','0%','107.9–110.0'],['第 17 跳','498/500','0.4%','111.9']
    ]),netTable('16:32 起逐跳发送，间隔 0.2 秒',['终点最小值','终点平均值','终点最大值'],[['93.1 ms','111.9 ms','184.5 ms']])],
    caveat:'两组发包方式与时间窗口不同。中间节点不回复 ICMP，无法据此判定终点有同样的丢包率。'
  },
  sgJs:{
    name:'江苏常州移动到新加坡',source:'NodeSeek #1078593',when:'2026-11-18',method:'Windows Ping、Speedtest、NetQuality',
    machine:'常州移动 200M 家宽。Ping 目标是 VPS，测速目标为 ViewQwest Singapore。',
    tables:[netTable('对 VPS 的 Ping 统计',['测量项目','白天','晚间'],[
      ['收到 / 发出','100 / 100','100 / 100'],['最低 / 最高','73 / 79 ms','76 / 95 ms'],['均值','73 ms','78 ms'],['丢包率','0%','0%']
    ]),netTable('对 ViewQwest 测速节点的吞吐量（Mbps）',['测量项目','白天','晚间'],[
      ['单连接下载','231.31','241.82'],['单连接上传','116.43','114.16'],['多连接下载','236.75','236.03'],['多连接上传','124.26','125.60']
    ])],
    caveat:networkNote+'Speedtest 节点与 BWH 实例不同。评估 VPS 的实际下载，请看上海移动直连 VPS 的 iPerf3 结果。'
  },
  sgSh:{
    name:'上海移动与新加坡 40G · 昼夜对照',source:'NodeSeek #1052095 / VPS 侦探',when:'2026-11-13 至 11-14',method:'iPerf3、Ping',
    machine:'上海移动 500M 家宽，Mac 通过 Wi-Fi 连接。新加坡 2 核、2 GB 内存、约 40G 磁盘。iPerf3 每项运行 30 秒。',
    tables:[netTable('Ping · 两轮测量',['指标','11 月 14 日白天','11 月 13 日晚间'],[
      ['收到 / 发出','100 / 100','60 / 60'],['最低 / 最高','79.31 / 146.18 ms','80.65 / 147.88 ms'],['平均值','101.99 ms','102.10 ms'],['P95','130.99 ms','126.30 ms'],['丢包率','0%','0%']
    ]),netTable('iPerf3 · 从上海用户视角看速率（Mbps）',['方向','白天','晚间'],[
      ['单连接下载','198.08','191.29'],['单连接上传','22.34','20.56'],['四连接下载','472.73','376.62'],['四连接上传','23.53','25.68']
    ]),netTable('发送端 TCP 重传次数',['方向','白天','晚间'],[
      ['单连接下载','4','2'],['单连接上传','1,688','3,820'],['四连接下载','2,202','93,983'],['四连接上传','2,083','2,179']
    ])],
    caveat:'Ping 没有丢包和四连接出现大量重传可以同时发生。每项测速的持续时间、协议和负载不同。'
  },
  dc9Small:{
    name:'洛杉矶 DC9 · 1 GB 内存样机',source:'VPSDuo',when:'2026-10-08',method:'Sysbench、fio、TCP 大包、Transfer',
    machine:'AMD EPYC Genoa，2 核、1 GB 内存。未获得有效的中国大陆 Speedtest 数据。',
    tables:[scores([['Sysbench','3617.99','6908.43']]),
      table('fio · 读取',['项目','吞吐量','IOPS'],[['4K 随机','27.3 MB/s','6,981'],['1M 顺序 Q8','11,925 MB/s','11,924']]),
      netTable('TCP 大包延迟（ms）',['地区','电信','联通','移动'],[
        ['北京',152,162,152],['上海',129,136,129],['江苏',133,147,142],['浙江',134,154,131],['湖北',142,150,146],
        ['广东',153,156,171],['四川',159,167,165],['新疆',147,162,186],['山西',274,321,367]
      ])],
    caveat:'山西读数异常偏高，建议单独复测。洛杉矶本地互测峰值不代表套餐限速或到国内的速度。虚拟化缓存会影响大块顺序读取。'
  },
  minibox:{
    name:'MINIBOX-10-512 · 35.8 小时监测',source:'WZE',when:'2026-12-27 08:38 报告快照',method:'自动线路监控',
    machine:'美国单台小流量 VPS。该窗口的三网平均延迟约 148 ms，平均丢包 3.17%。',
    tables:[netTable('按运营商对照丢包率',['线路','中位延迟','平均丢包','晚高峰丢包','平峰丢包'],[
      ['电信','145.5 ms','8.85%','9.13%','8.66%'],['联通','146.7 ms','0.02%','0.06%','0.01%'],['移动','150.4 ms','0.65%','2.75%','0.03%']
    ])],
    caveat:'这是滚动监控中的固定时间窗口。它不代表其他套餐或当前网络状况。'
  }
};

// 优先展示网络测试，同一来源的机器和硬件信息只保留一份。
export const samples=Object.fromEntries(Object.entries({...reports,...networkReports}).map(([id,report])=>{
 const tables=[...(observed[id]||[]),...(netQuality[id]||[]),...report.tables.filter(t=>t.kind==='network'),...(networkTables[id]||[]),...report.tables.filter(t=>t.kind==='hardware')];
 return [id,{...report,tables}];
}));

export const articleSamples = {
  platform:['sgSh','hangzhou'],export:['guangdong','tqNl1','telecom','unicom'],hangzhou:['hangzhou','zhengzhou','tqNl9'],
  routes:['guangdong','tqUs6','tqUs9','tqTokyo','dc9Peak','telecom','unicom','dc6','dc9','hangzhou'],
  asia:['hkBench','tokyo','osakaNet','osakaJs','tqHk','tqOsakaDay','tqOsakaNight','henan','hkProbe','hkNight','osaka'],
  sla:['dc5'],singapore:['sgSh','tqSg','sgJs','sg160','sg1'],
  basic:['dc2'],dubai:['dubai','guangdong'],limited:['megabox'],roundup:['hkProbe','dc9Small','minibox']
};
export const planSamples = {
  95:['hkBench','tqHk','hkNight','hkProbe'],108:['tokyo'],134:['osakaJs','tqOsakaDay','tqOsakaNight','osakaNet','osaka'],
  165:['dc5'],173:['sgSh','tqSg'],175:['sg160','sgSh','tqSg']
};
