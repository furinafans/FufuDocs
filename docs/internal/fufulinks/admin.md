---
title: 管理接口
description: FufuLinks 管理员认证、友链审核和 AI 审核设置接口。
sidebar:
  order: 2
  attrs:
    data-icon: padlock
---

<span class="fufu-method" data-method="POST">POST</span> <code class="fufu-api-path">/api/v1/admin/login</code> 接收 `username` 和 `password`，返回 `token` 和 `expiresIn`。后续管理操作携带 `Authorization: Bearer <token>`。

| 方法 | 路径 | 行为 |
| --- | --- | --- |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/admin/applications` | 按 `status`、`limit` 和 `cursor` 查询申请，默认显示待审核 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/admin/links` | 按 `limit` 和 `cursor` 读取已发布友链及管理 ID、权重 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/admin/ai-settings` | 读取审核开关、当前模型及模型配置列表 |
| <span class="fufu-method" data-method="PATCH">PATCH</span> | `/api/v1/admin/ai-settings` | 切换当前模型或设置审核开关 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/ai-settings/models` | 新增模型配置 |
| <span class="fufu-method" data-method="PATCH">PATCH</span> | `/api/v1/admin/ai-settings/models/{id}` | 修改指定模型配置 |
| <span class="fufu-method" data-method="DELETE">DELETE</span> | `/api/v1/admin/ai-settings/models/{id}` | 删除指定模型配置 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/ai-settings/test` | 测试模型草稿的连通性和结构化输出 |
| <span class="fufu-method" data-method="GET">GET</span> | `/api/v1/admin/applications/{id}/ai-review` | 读取申请最近的 AI 审核任务和报告 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/applications/{id}/ai-review` | 重新发起存疑申请的 AI 审核 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/links` | 提交 FFLink 字段，可选填联系邮箱 `email` 和排序权重 `weight`，直接发布并返回新友链 ID |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/applications/{id}/decision` | 提交 `APPROVE` 或 `REJECT`，可附审核备注，通过时可分配标签 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/categories` | 用 `slug` 和 `name` 创建标签 |
| <span class="fufu-method" data-method="PATCH">PATCH</span> | `/api/v1/admin/categories/{slug}` | 修改标签 `name` |
| <span class="fufu-method" data-method="PATCH">PATCH</span> | `/api/v1/admin/links/{id}/weight` | 提交 `{"weight": 10}` 更新已发布友链的排序权重，成功返回 HTTP 204 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/links/{id}/withdraw` | 下架已发布友链 |
| <span class="fufu-method" data-method="POST">POST</span> | `/api/v1/admin/logout` | 结束当前登录会话 |

管理员手动录入的邮箱也校验格式和 254 字符上限，仅保存于新增操作记录。

AI 自动审核和人工审核通过的申请均以权重 `0` 发布。管理员手动新增时可设定 32 位有符号整数权重，省略时使用 `0`。管理员也可在已发布友链列表修改权重。权重越大，友链在公开列表中越靠前。

审核请求示例：

```json title="请求示例 · JSON" wrap
{
  "decision": "APPROVE",
  "note": "审核通过",
  "categories": ["technology"]
}
```

审核通过时，未指定 `categories` 会沿用申请中选择的标签。显式提供空数组会按无标签发布。申请状态、正式友链、标签关联与审核记录在同一事务提交。审核失败可以修正请求后重试，已处理的申请会返回 `409`。
