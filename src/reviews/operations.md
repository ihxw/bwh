假设今晚要更新 WooCommerce 的支付插件，海外买家仍在下单。运维人员需要同时准备两件事，既能恢复升级前的程序，也能保住升级后新产生的订单。

## KiwiVM 的自动备份和快照怎么分工？

BWH 多款产品列有免费自动备份和免费快照。自动备份由平台安排，可用于找回历史状态。快照由你在重要变更前创建，便于保留一个明确的恢复点。购买时核对具体套餐，在 KiwiVM 中查看最近成功时间、可用数量和保留期限。

例如自动备份在周一生成，周四要上线新主题。周四发布前手动留一份快照，回退时就有更接近上线时间的选择。别把已有自动备份当成每笔交易都有副本的保证。

## 大促前的一次升级演练

1. **先记录基线**。保存当前程序、主题和插件版本，记录最后一笔订单号。给数据库做一致性备份，把副本存到另一处，并确认可以读取。
2. **再创建快照**。在 KiwiVM 中创建升级前的快照，记下时间和版本。若应用有持续写入，根据程序要求安排维护窗口。
3. **验证交易链路**。升级后在沙箱里测试下单、回调和退款，核对库存变更与通知邮件。不要用真实客户订单做演练。
4. **出错时保护新订单**。先暂停相关写入，保存当前数据和支付流水。能单独回退插件就优先回退插件。若必须恢复整机，先确认新增订单有可恢复的副本，完成支付对账后再开放结账。

恢复整台 VPS 可能把数据库一起退回快照时刻。平台显示付款成功，店铺却查不到订单时，先核对支付交易号，避免重复扣款或重复发货。

<h2 id="support">客服工单怎么写，哪些问题可以交给 BWH？</h2>

BWH 提供全天候基础设施监控，客户区可以提交并跟进工单。主机或网络异常时，工单能集中保存时间、现象和后续回复。监控服务没有给每张工单承诺固定回复时间，大促期间仍要安排自己的技术值班。

如果商品页可用、只有某个插件报错，先由网站维护人员检查程序日志。若多个地区都无法访问，且控制台出现异常，再向服务商提供实例编号、时区和影响范围。下面这份模板可用于报告网络或宿主机问题。

> **Subject — Please check network connectivity for VPS [service ID]**
>
> Our storefront became unreachable at [date and time in UTC]. We observed [symptoms] from [locations and networks]. KiwiVM shows [status]. We have checked [steps and results]. Could you check the host and network for this VPS and let us know whether there is an ongoing incident? We can provide redacted logs if needed.

把方括号内容换成实际情况即可。截图遮住客户资料、密码和密钥。已有客户从官方客户区提交工单。若业务需要书面可用率保障，可了解洛杉矶 [DC5 的 SLA 和补偿条件](/articles/bwh-dc5-sla/)。该机房列有电信 CN2 GIA、联通 Premium 和移动 CMIN2 互联。
