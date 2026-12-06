# 机场 MD 数据结构

解析器：`src/lib/airports.ts`。原始 MD 只读，不会被改写。文件名格式 `NN_名称.md`（`00_` 开头为说明文件）。

每个文件由开头的品牌介绍和以「一、标题」+ `------` 分隔的段落组成。

| 段落 | 读取内容 |
|---|---|
| 一、基本信息 | 中文名、英文名 / 英文品牌、推广链接、官网、品牌定位、最大优势、适合人群 |
| 二、线路与节点 | 节点地区（含「共 N 个节点」）、线路类型、协议（顿号分隔） |
| 三、套餐与价格 | 分组标题（周期套餐 / 年付… / 不限时流量包 / 独享…），缩进行 `名称：N GB/月，月付 ¥x｜季付 ¥x｜半年付 ¥x｜年付 ¥x｜两年付 ¥x｜三年付 ¥x`；单价写法 `¥x/月`、`¥x/年`、`¥x` |
| 四、流量规则 | 原文展示 |
| 五、设备与客户端 | 支持系统、可导入 Clash、订阅链接获取（决定 A/B） |
| 六、流媒体与 AI | 原文展示 |
| 七、优惠码 | 优惠码、折扣、适用套餐、不适用、使用限制 |
| 八、客服与防骗 | 原文展示 |
| 九、购买流程 | 有序步骤 |
| 十、节点测速与实测 | 以 `【…】` 开头的记录块 |

## 字段对应

| 指令字段 | 实现字段 | 说明 |
|---|---|---|
| name / english_name / slug | name / englishName / slug | slug 取 `airport-meta.json`，否则由英文名生成 |
| logo | mark | 资料未提供 Logo，暂用文字标识 |
| description | description | 品牌定位 |
| category / recommendation_order | category / order | 订阅原文 / 总目录顺序 |
| official_url / registration_url | officialUrl / registrationUrl | |
| affiliate_disclosure | 全站披露页与按钮标注 | |
| coupon_code / plans / traffic_allowance / billing_cycle | coupon / plans[].trafficGB / plans[].prices | 1 TB 按 1000 GB 比较，显示保留原文 |
| node_count / node_regions / network_type / protocols | nodeCount / regions / lineType, lineTags / protocols | |
| supported_clients | platforms, namedClients | |
| cfw_compatibility | namedClients 是否含 Clash for Windows | 无依据即「未核实」 |
| mihomo_compatibility | namedClients、按协议判断 | |
| subscription_format | 资料未提供 | 页面提示向客服确认 |
| subscription_access_method / requirements / eligible_plans | subscriptionAccess / subscriptionNotes / eligibleNote | |
| customer_service / advantages / limitations | service / strengths / limitations | 限制只摘录资料中的事实 |
| speedtest_images / source / verified_at / updated_at | image / 页面来源说明 / 缺失 / updatedAt | |

校验：`npm run validate:content` 使用 Zod 校验结构，核对推广链接与总目录一致、每个带周期的价格与原文一致、周期价格递增，并输出 `airport-data-validation.md`。
