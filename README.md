# BWH VPS 指南

[线上站点](https://bwh.wmzhj.com) 使用 Astro 生成静态页面，由 Nginx 提供服务。Node.js 24，更新目录另需 Python 3、curl 和时区数据库。

## 维护与发布

```sh
npm ci
npm run catalog
npm run build
cp -a dist/. /var/www/bwh-aff-site/
```

只修改文章可跳过 catalog。价格使用北京时间的快照，页面不向商家发起后台请求。更新时检查 catalog.json 的差异，特别是下架产品、价格、机房和新增 PID。删除页面时也需处理线上旧路径。Nginx 配置在 /etc/nginx/sites-available/bwh-aff-site。

- scripts/catalog.py 按 PID 合并 [官方目录](https://bwh88.net/order/catalog.json) 中的机房、价格、网络互联、设施和缺货状态。金额为美元分。另读 [迪拜独立产品页](https://bwh88.net/dubai-vps.php) 的月价，独立页未提供逐机房库存。
- src/data/plans.js 维护系列、套餐点评和推广链接。购买只按[官方镜像规则](https://bwh88.net/kb.php?action=displayarticle&id=28)传 aff 和 pid，周期和机房由读者在购物车选择。
- src/data/articles.js 维护文章列表。带 pid 的条目从 src/reviews/ 加载同名 Markdown。三篇早期文章保留原 Astro 路径。
- src/pages/plans/ 生成列表与详情。src/components/Match.astro 按用途、官方互联、单次预算、付款周期与最低内存筛选。
- 价格或配置改变后，检查文章中的例子、首页精选和相邻产品说明，重新构建。未设置定时任务。

## 机房网络和实际路由

- `src/data/lines.js` 从 `catalog.json` 的 `networks` 读取每个机房的互联。维护机房名、运营商分类、常见 AS 编号和筛选项时，核实原目录的 `locations[].datacenters[].desc`。未分列三网就保留本地或国际互联。AS 编号只用于解释名称。
- `/plans/?line=cn2-gia` 可按线路查价。与 `dc` 或 `cycle` 一起使用时，同一个机房在该周期必须可选且列有相应互联。当前筛选支持 `cn2-gia`、`ctgnet`、`chinanet`、`premium`、`cmin2`、`softbank`、`china-direct`、`uae`、`local`。迪拜独立系列库存未知。
- `src/data/probes.js` 记录 TCPQuality 报告编号、实测日期和 IPv4 样本。延迟、探测丢包率和线路按地区及电信、联通、移动排序，上传与下载单独按测速端点整理。原始标签 `failed` 只表示未识别线路。定期核对零丢包计数和测速单位。
- `src/data/observed.js` 和 `src/data/netquality.js` 按报告分别保存去程、回程、协议及节点。表格的 `route: true` 区分线路和测速。客户端测速方向与 VPS 发送接收相反。
- `src/data/pathExamples.js` 用文章、报告和行名引用样本，每个链接定位到相应报告。机房表、套餐页及 `plans.json` 的 `routeSample` 来自相同记录，可以通过 `id` 在 `benchmarks.json` 查找原表。历史限量套餐需保留提示。

## 编辑记录

NodeSeek 公开索引中的帖子编号供复核。数据均为第三方观察。个别记录只可见搜索摘录，不按缺失数据推断持续性能。

| 选题 | 帖号 |
| --- | --- |
| 杭州十五机房与郑州三网回程 | 945932、942908 |
| 广东电信、广东联通、DC6 与 DC9 回程和跑分 | 943221、939065、931644、866574、1097051、1105481 |
| 香港、大阪、亚太样机 | 615014、1070191、711928、715179 |
| 新加坡 | 1078593、763580 |
| TCPQuality 北美、荷兰 | 1099245、1141829、1146844、952311（The Amsterdam Plan） |
| TCPQuality 香港、日本、新加坡 | 867503、938434、1080894、1054248 |
| DC5 SLA | 707928 |
| MEGABOX PRO | 1153690 |
| DC2、迪拜电商系列 | 594371、594894 |

复核 [东京迁入样机](https://www.stockvps.org/review/jptyo_8)、[MINIBOX 短期监测](https://wze.me/reports/bwh.html)、[DC9 轻量样机](https://vpsduo.com/review/bandwagonhost-dc9-review.html)、[上海移动两轮测试](https://www.vpszhentan.com/1288.html)、[香港测试](https://vps.app/posts/bandwagonhost-hkhk8-review/)、[服务条款](https://bwh88.net/terms-of-service) 和 [SLA](https://bwh88.net/sla) 时留意日期和产品范围。

## 发布评测

- `src/data/benchmarks.js` 保存公开数值、方法、单位和已知限制。编辑时核实线路方向、测试时段、样机所属系列和机房编号。只记录确认过的项目，避免把历史活动款、迁移样机当成常规在售套餐。
- `articleSamples` 和 `planSamples` 让相应文章和套餐页展示原生折叠栏。内容随静态 HTML 返回。脚本关闭时仍能用键盘或触屏展开。检索页按机房、运营商、脚本、帖号和文章主题在本地筛选。
- 在 `src/data/articles.js` 写明发布日期、实际修订日期及文章涉及的产品。新增文章如果带有 PID，在 `src/reviews/` 增加对应的 Markdown。需要图表时，可参考 `src/components/Latency.astro` 从同一份样本生成默认值和交互图。
- 外贸商城流量计算器在 `src/components/StoreTraffic.astro`。静态算例和浏览器都用 `src/data/trafficEstimate.js` 的公式。按 30 天、十进制 GB 测算，多留 20% 作为示例余量。流量档位来自当前套餐的 `transferLevels`。更新案例要同步检查正文、无脚本表格和跳转筛选条件。
- `src/components/ArticleOffers.astro` 定义按场景推荐的套餐与付款周期，按 PID 读取现价。相关产品也要登记到 `src/data/articles.js` 的 `products`，使价格变化能够反映到文章修改时间。
- 单次执行 `npm run catalog` 会更新报价核对日期，并保留没有改动的报价上次变化日期。只有内容有变化时才调整网页的修改日期。常设栏目日期和站点结构在 `src/data/discovery.js`。

## 抓取与阅读入口

[站点地图](https://bwh.wmzhj.com/sitemap.xml) 仅收录规范 HTML 地址。筛选参数共享列表页的规范地址。可用 [RSS](https://bwh.wmzhj.com/rss.xml) 订阅文章，或在 [机房表](https://bwh.wmzhj.com/datacenters/) 查找线路和对应配置。

- [文本目录](https://bwh.wmzhj.com/llms.txt)、[套餐 JSON](https://bwh.wmzhj.com/plans.json) 和 [测试记录 JSON](https://bwh.wmzhj.com/benchmarks.json) 都由同一套站内数据生成。表格顺序、单位与来源说明以各记录为准。
- `scripts/markdown.mjs` 在静态构建结束时读取网页主体并输出同目录 `index.md`。开发模式下需先构建才能看到这些静态文件。
- Nginx 的 HTTPS 虚拟主机包含 `/etc/nginx/snippets/bwh-discovery.conf`。更新 `deploy/bwh-discovery.conf` 后使用下列命令同步。明确将 `text/markdown` 列为首选的客户端可以使用原页面地址请求文本。默认访问仍为 HTML。

```sh
install -m 644 deploy/bwh-discovery.conf /etc/nginx/snippets/bwh-discovery.conf
nginx -t
systemctl reload nginx
curl -I https://bwh.wmzhj.com/articles/bwh-hangzhou-network/
curl -I -H 'Accept: text/markdown' https://bwh.wmzhj.com/articles/bwh-hangzhou-network/
```

## 通知搜索引擎与查看日志

仅在实际发布更新后手动调用 [IndexNow](https://www.indexnow.org/documentation)。传入已上线的规范路径。构建和预览均不会提交。HTTP 200 表示收到，202 表示收到后待验证。收录及排名由搜索引擎决定。

```sh
python3 scripts/indexnow.py /articles/bwh-hangzhou-network/
python3 scripts/discovery_report.py
```

本机密钥位于 `~/.config/bwh-aff-site/indexnow.key`，对应的域名验证文件在站点根目录独立维护。迁移服务器时保留或更换两者。密钥、验证文件、运行日志均不进入仓库。发布时不要清除该验证文件。

报告默认读取 `/var/log/nginx/bwh-access.log`，也可指定一个或多个日志文件，包括 gzip 归档。只汇总状态码、页面数和来源，不输出 IP 和查询参数。User-Agent 可以伪造，Cloudflare 缓存命中和边缘拦截不一定到达源站。应结合 Cloudflare 事件和站长平台的收录报告判断。
