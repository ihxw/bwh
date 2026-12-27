# BWH VPS 指南

基于 Astro 的中文静态站，部署在 Nginx：<https://bwh.wmzhj.com>

## 本地构建

需要 Node.js 24 或兼容的 LTS 版本。

```sh
npm ci
npm run build
```

构建结果在 `dist/`。当前服务器的站点目录是 `/var/www/bwh-aff-site`，Nginx 配置位于 `/etc/nginx/sites-available/bwh-aff-site`。

在服务器更新内容后可运行：

```sh
npm ci
npm run build
cp -a dist/. /var/www/bwh-aff-site/
```

## 编辑内容

- 首页：`src/pages/index.astro`
- 页面布局和样式：`src/layouts/Base.astro`
- 关于页：`src/pages/about.astro`
- 推广披露：`src/pages/disclosure.astro`
- 站点规范域名：`astro.config.mjs`

套餐价格、库存和服务条件会变化，发布前应核对官方信息。推广链接和披露文案也应保持准确。

## 文章

- `src/pages/articles/bwh-2026-coupon-guide.astro`：优惠码核验与付款周期
- `src/pages/articles/bwh-2026-vps-selection.astro`：用途、线路与运维成本
- `src/pages/articles/index.astro`：文章目录

- `src/pages/articles/bwh-2026-review-roundup.astro`：第三方实测数据整理与选购解读
