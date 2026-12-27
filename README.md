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

- scripts/catalog.py 按 PID 合并 [官方目录](https://bwh88.net/order/catalog.json) 中的机房、价格和缺货状态。金额为美元分。另读 [迪拜独立产品页](https://bwh88.net/dubai-vps.php) 的月价，独立页未提供逐机房库存。
- src/data/plans.js 维护系列、机房中文标签、套餐点评和推广链接。购买只按[官方镜像规则](https://bwh88.net/kb.php?action=displayarticle&id=28)传 aff 和 pid，周期和机房由读者在购物车选择。
- src/data/articles.js 维护文章列表。带 pid 的条目从 src/reviews/ 加载同名 Markdown。三篇早期文章保留原 Astro 路径。
- src/pages/plans/ 生成列表与详情。src/components/Match.astro 按用途、单次预算、付款周期与最低内存筛选。
- 价格或配置改变后，检查文章中的例子、首页精选和相邻产品说明，重新构建。未设置定时任务。

## 编辑记录

NodeSeek 公开索引中的帖子编号供复核。数据均为第三方观察。个别记录只可见搜索摘录，不按缺失数据推断持续性能。

| 选题 | 帖号 |
| --- | --- |
| 广东电信、广东联通、DC6 与 DC9 跑分 | 943221、939065、1097051、1105481 |
| 香港、大阪、亚太样机 | 615014、1070191、711928 |
| 新加坡 | 1078593、763580 |
| DC5 SLA | 707928 |
| MEGABOX PRO | 1153690 |
| DC2、迪拜电商系列 | 594371、594894 |

复核 [上海移动两轮测试](https://www.vpszhentan.com/1288.html)、[香港测试](https://vps.app/posts/bandwagonhost-hkhk8-review/)、[服务条款](https://bwh88.net/terms-of-service) 和 [SLA](https://bwh88.net/sla) 时留意日期和产品范围。
