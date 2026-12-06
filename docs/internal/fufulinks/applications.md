# 提交申请

想让自己的站点加入友链，请前往[友链申请页面](https://furina.blog/apply)填写并提交，审核通过后会出现在公开目录。

## 通过 API 提交

需要通过程序提交申请时，向 `POST /api/v1/applications` 发送 JSON，无需认证。

```sh title="请求示例 · cURL" wrap
curl -X POST https://links.furina.blog/api/v1/applications \
  -H "Content-Type: application/json" \
  -d '{
    "title": "独立博客",
    "imgurl": "https://blog.example.org/avatar.png",
    "desc": "记录技术与生活。",
    "siteurl": "https://blog.example.org/",
    "tags": ["technology"],
    "email": "owner@example.org"
  }'
```

请求体包含[FFLink 字段](../../../src/content/docs/fufulinks/index.md#fflink-数据格式)，以及可选的 `email`。

- `siteurl` 和 `imgurl` 必须是 HTTPS 地址，HTTP 地址将无法通过审核。
- `title`、`desc` 不能为空白。
- `tags` 最多 10 个，且须为已有的标签编码。
- `email` 须为有效邮箱，最长 254 个字符，仅用于申请记录和接收提醒。

| 状态码 | 含义 |
| --- | --- |
| `201` | 已提交，等待审核。响应体为 `{"id": 123, "status": "PENDING"}`，`id` 是申请 ID。 |
| `400` | 请求格式或字段不合法。 |
| `409` | 该站点已有待审核申请，或已收录。 |
| `429` | 请求过于频繁，请稍后重试。 |

错误响应的类型为 `application/problem+json`，包含 `status` 和 `detail`。

[申请接口 OpenAPI](applications.openapi.yaml)
